import { useState, useEffect } from 'react';
import { ShoppingCart, Trash2, Minus, Plus, ArrowLeft, CreditCard } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { useNavigate } from 'react-router';

// Reusable cart item component
const CartItem = ({ item, updateQuantity, removeItem }) => (
  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 py-4">
    <div className="relative w-20 h-20 rounded-md overflow-hidden bg-gray-100">
      <img
        src={item.image?.url || "/placeholder.svg"}
        alt={item.name}
        className="object-cover w-full h-full"
      />
    </div>

    <div className="flex-1 min-w-0">
      <h3 className="font-medium text-sm sm:text-base text-gray-900 truncate">{item.name}</h3>
      <p className="text-sm text-gray-500 mt-1">₹{item.price.toFixed(2)}</p>
    </div>

    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mt-2 sm:mt-0 w-full sm:w-auto">
      <div className="flex items-center border rounded-md">
        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-none"
          onClick={() => updateQuantity(item._id, Math.max(1, item.quantity - 1))}
        >
          <Minus className="h-3 w-3" />
        </Button>
        <span className="w-8 text-center">{item.quantity}</span>
        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-none"
          onClick={() => updateQuantity(item._id, item.quantity + 1)}
        >
          <Plus className="h-3 w-3" />
        </Button>
      </div>

      <div className="flex items-center justify-between w-full sm:w-auto">
        <span className="font-medium sm:ml-4 text-gray-900 sm:w-20 text-right">
          ₹{(item.price * item.quantity).toFixed(2)}
        </span>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-red-500 ml-2"
          onClick={() => removeItem(item._id)}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  </div>
);

export default function CartPage() {
  const [cartItems, setCartItems] = useState([]);
  const [promoCode, setPromoCode] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Fetch cart items from API when component mounts
  useEffect(() => {
    fetchCartItems();
  }, []);

  const fetchCartItems = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/cart', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          // Add authentication headers if needed
        },
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch cart items');
      }
      
      const data = await response.json();
      setCartItems(data.items || []);
    } catch (error) {
      console.error('Error fetching cart:', error);
      // Fallback to local storage if API fails
      const storedCart = localStorage.getItem('cart');
      if (storedCart) {
        try {
          setCartItems(JSON.parse(storedCart));
        } catch (e) {
          console.error('Error parsing stored cart:', e);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (id, newQuantity) => {
    try {
      const response = await fetch(`http://localhost:5000/api/cart/update`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          // Add authentication headers if needed
        },
        body: JSON.stringify({
          productId: id,
          quantity: newQuantity
        }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to update cart');
      }
      
      // Update local state
      setCartItems(cartItems.map(item =>
        item._id === id ? { ...item, quantity: newQuantity } : item
      ));
      
      // Update local storage backup
      updateLocalStorage();
    } catch (error) {
      console.error('Error updating cart:', error);
      // Fallback: Update local state only
      setCartItems(cartItems.map(item =>
        item._id === id ? { ...item, quantity: newQuantity } : item
      ));
      updateLocalStorage();
    }
  };

  const removeItem = async (id) => {
    try {
      const response = await fetch(`http://localhost:5000/api/cart/remove`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          // Add authentication headers if needed
        },
        body: JSON.stringify({
          productId: id
        }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to remove item');
      }
      
      // Update local state
      setCartItems(cartItems.filter(item => item._id !== id));
      
      // Update local storage backup
      updateLocalStorage();
    } catch (error) {
      console.error('Error removing item:', error);
      // Fallback: Update local state only
      setCartItems(cartItems.filter(item => item._id !== id));
      updateLocalStorage();
    }
  };

  const updateLocalStorage = () => {
    localStorage.setItem('cart', JSON.stringify(cartItems));
  };

  const applyPromoCode = () => {
    if (promoCode.toLowerCase() === 'discount10') {
      setPromoApplied(true);
    } else {
      // Show error message for invalid promo code
      alert('Invalid promo code. Try "discount10" for 10% off.');
    }
  };

  const proceedToCheckout = () => {
    // Save cart items to local storage before navigating
    localStorage.setItem('cart', JSON.stringify(cartItems));
    
    // Pass cart items and promo data to checkout page
    navigate('/checkout', { 
      state: { 
        items: cartItems,
        discount: promoApplied ? 0.1 : 0
      } 
    });
  };

  const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const shipping = subtotal > 1000 ? 0 : 49;
  const discount = promoApplied ? subtotal * 0.1 : 0;
  const total = subtotal + shipping - discount;

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 flex justify-center items-center h-64">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="flex items-center mb-6">
        <Button variant="ghost" size="sm" className="mr-2" onClick={() => navigate('/shop')}>
          <ArrowLeft className="h-4 w-4 mr-1" /> Continue Shopping
        </Button>
        <h1 className="text-2xl font-bold flex items-center">
          <ShoppingCart className="mr-2 h-6 w-6" /> Shopping Cart
        </h1>
      </div>

      {cartItems.length === 0 ? (
        <Card className="mb-8">
          <CardContent className="pt-6 pb-8 text-center">
            <div className="mx-auto rounded-full bg-gray-100 p-3 w-12 h-12 flex items-center justify-center mb-4">
              <ShoppingCart className="h-6 w-6 text-gray-500" />
            </div>
            <h3 className="text-lg font-medium mb-2">Your cart is empty</h3>
            <p className="text-gray-500 mb-4">Looks like you haven't added anything to your cart yet.</p>
            <Button onClick={() => navigate('/shop')}>
              Browse Products
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Cart Items ({cartItems.reduce((sum, item) => sum + item.quantity, 0)})</CardTitle>
              </CardHeader>
              <CardContent>
                {cartItems.map((item, idx) => (
                  <div key={item._id}>
                    <CartItem item={item} updateQuantity={updateQuantity} removeItem={removeItem} />
                    {idx !== cartItems.length - 1 && <Separator />}
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          <div>
            <Card className="sticky top-8">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Subtotal</span>
                    <span>₹{subtotal.toFixed(2)}</span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-gray-500">Shipping</span>
                    <span>{shipping === 0 ? 'Free' : `₹${shipping.toFixed(2)}`}</span>
                  </div>

                  {promoApplied && (
                    <div className="flex justify-between text-green-600">
                      <span>Discount (10%)</span>
                      <span>-₹{discount.toFixed(2)}</span>
                    </div>
                  )}

                  <Separator />

                  <div className="flex justify-between font-medium text-lg">
                    <span>Total</span>
                    <span>₹{total.toFixed(2)}</span>
                  </div>

                  <div className="pt-4">
                    <div className="flex gap-2 mb-2">
                      <input
                        type="text"
                        placeholder="Promo code"
                        className="flex-1 px-3 py-2 border rounded-md text-sm"
                        value={promoCode}
                        onChange={(e) => setPromoCode(e.target.value)}
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={applyPromoCode}
                        disabled={promoApplied}
                      >
                        Apply
                      </Button>
                    </div>

                    {promoApplied && (
                      <Alert variant="success" className="bg-green-50 text-green-800 border-green-200 mb-4">
                        <AlertDescription className="text-xs">
                          Promo code applied successfully!
                        </AlertDescription>
                      </Alert>
                    )}
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button 
                  className="w-full" 
                  size="lg" 
                  onClick={proceedToCheckout}
                  disabled={cartItems.length === 0}
                >
                  <CreditCard className="mr-2 h-4 w-4" />
                  Proceed to Checkout
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}