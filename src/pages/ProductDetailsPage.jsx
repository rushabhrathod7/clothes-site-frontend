import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router';
import { 
  ShoppingCart, 
  Heart, 
  Star, 
  Check, 
  ChevronRight, 
  Minus, 
  Plus,
  MessageSquare,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import ProductRating from '@/components/products/ProductRating';
import ProductReviews from '@/components/reviews/ProductReviews';
import { useAuth } from '@clerk/clerk-react';

// Get API URL from environment
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Add this utility function to get auth token
const getAuthToken = async (getToken) => {
  try {
    return await getToken();
  } catch (error) {
    console.error('Error getting auth token:', error);
    return null;
  }
};

export default function ProductDetailsPage() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { userId, isLoaded, getToken } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedQuantity, setSelectedQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [hasPurchasedProduct, setHasPurchasedProduct] = useState(false);

  // Check if user has purchased the product
  const checkIfPurchased = useCallback(async () => {
    if (!userId || !isLoaded) {
      return;
    }

    try {
      const token = await getAuthToken(getToken);
      if (!token) {
        console.log('No auth token available');
        return;
      }

      const response = await fetch(`${API_URL}/user/orders/user/orders`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Include cookies in the request
      });
      
      if (!response.ok) {
        if (response.status === 401) {
          console.log('User not authenticated');
          return;
        }
        throw new Error(`Failed to fetch orders: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      if (!data.success) {
        throw new Error(data.message || 'Failed to fetch orders');
      }

      const hasDeliveredOrder = data.data.some(order => 
        order.status === 'delivered' && 
        order.items.some(item => item.product._id === productId)
      );
      
      setHasPurchasedProduct(hasDeliveredOrder);
    } catch (error) {
      console.error('Error checking purchase status:', error);
    }
  }, [userId, productId, isLoaded, getToken]);

  // Fetch product details and check purchase status
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch product details
        const productResponse = await fetch(`${API_URL}/public/products/${productId}`);
        const productData = await productResponse.json();
        setProduct(productData.data);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    checkIfPurchased();
  }, [productId, checkIfPurchased]);

  const handleAddToCart = async () => {
    try {
      await fetch(`${API_URL}/cart/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          productId,
          quantity: selectedQuantity,
        }),
      });
      navigate('/cart');
    } catch (error) {
      console.error('Error adding to cart:', error);
    }
  };

  const handleBuyNow = () => {
    navigate('/checkout', {
      state: {
        items: [{
          ...product,
          quantity: selectedQuantity,
        }],
        buyNow: true,
      }
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold mb-4">Product Not Found</h2>
        <p className="text-gray-600 mb-8">The product you're looking for doesn't exist or has been removed.</p>
        <Button onClick={() => navigate('/shop')}>Continue Shopping</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background px-4 py-8 pt-24">
      <div className="container mx-auto max-w-7xl">
        {/* Breadcrumbs */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <Button variant="link" className="p-0 h-auto" onClick={() => navigate('/')}>Home</Button>
          <ChevronRight className="h-4 w-4" />
          <Button variant="link" className="p-0 h-auto" onClick={() => navigate('/shop')}>Shop</Button>
          <ChevronRight className="h-4 w-4" />
          <span className="text-foreground">{product.name}</span>
        </div>

        {/* Product Details */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16">
          {/* Product Images */}
          <div className="space-y-4">
            <div className="aspect-square rounded-lg overflow-hidden bg-gray-100">
              {product.images?.length > 0 && (
                <img
                  src={product.images[selectedImage].url}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
            {product.images?.length > 1 && (
              <div className="grid grid-cols-4 gap-4">
                {product.images.map((imageObj, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`aspect-square rounded-md overflow-hidden bg-gray-100 ${
                      selectedImage === index ? 'ring-2 ring-primary' : ''
                    }`}
                  >
                    <img
                      src={imageObj.url}
                      alt={`${product.name} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            {product.stock > 0 ? (
              <Badge variant="secondary" className="mb-4">In Stock</Badge>
            ) : (
              <Badge variant="destructive" className="mb-4">Out of Stock</Badge>
            )}

            <h1 className="text-3xl font-bold text-gray-900 mb-2">{product.name}</h1>

            {/* Product Rating and Reviews Link */}
            <div className="flex items-center mt-2 mb-4">
              <div className="flex items-center mr-4">
                <ProductRating 
                  rating={product.rating || 0} 
                  reviewCount={product.numReviews || 0} 
                  size="sm"
                />
              </div>
              <Separator orientation="vertical" className="h-5 mx-2" />
              <Link 
                to={`/products/${product._id}/reviews`} 
                className="text-sm text-blue-600 hover:underline flex items-center"
              >
                <MessageSquare className="h-4 w-4 mr-1" />
                {product.numReviews || 0} {product.numReviews === 1 ? 'review' : 'reviews'}
              </Link>
            </div>

            <div className="space-y-2">
              <p className="text-3xl font-bold text-gray-900">₹{product.price}</p>
              {product.originalPrice && (
                <p className="text-sm text-gray-500">
                  <span className="line-through">₹{product.originalPrice}</span>
                  <span className="ml-2 text-green-600">
                    {Math.round((1 - product.price / product.originalPrice) * 100)}% off
                  </span>
                </p>
              )}
            </div>

            <Separator />

            {product.stock > 0 && (
              <div className="space-y-4">
                <div className="flex items-center space-x-4">
                  <span className="text-sm font-medium text-gray-900">Quantity:</span>
                  <div className="flex items-center border rounded-md">
                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-none"
                      onClick={() => setSelectedQuantity(q => Math.max(1, q - 1))}
                      disabled={selectedQuantity <= 1}>
                      <Minus className="h-3 w-3" />
                    </Button>
                    <span className="w-12 text-center">{selectedQuantity}</span>
                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-none"
                      onClick={() => setSelectedQuantity(q => Math.min(product.stock, q + 1))}
                      disabled={selectedQuantity >= product.stock}>
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                  <span className="text-sm text-gray-500">{product.stock} items available</span>
                </div>

                <div className="flex space-x-4">
                  <Button onClick={handleBuyNow} className="flex-1" size="lg">
                    Buy Now <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                  <Button onClick={handleAddToCart} variant="outline" className="flex-1" size="lg">
                    Add to Cart <ShoppingCart className="ml-2 h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className={`h-11 w-11 ${isWishlisted ? 'text-red-500 fill-red-500' : ''}`}
                    onClick={() => setIsWishlisted(!isWishlisted)}
                  >
                    <Heart className="h-5 w-5" />
                  </Button>
                </div>
              </div>
            )}

            <Separator />

            <div className="space-y-4">
              <h3 className="text-lg font-medium">Description</h3>
              <p className="text-gray-600">{product.description}</p>

              {product.features?.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-lg font-medium mb-4">Key Features</h3>
                  <ul className="space-y-2">
                    {product.features.map((feature, index) => (
                      <li key={index} className="flex items-center text-gray-600">
                        <Check className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="mt-8">
          <ProductReviews 
            productId={productId} 
            productTitle={product?.name}
            hasPurchasedProduct={hasPurchasedProduct}
          />
        </div>
      </div>
    </div>
  );
}
