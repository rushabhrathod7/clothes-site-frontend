import { useState, useEffect, useCallback } from "react";
import { useLocation, useNavigate } from "react-router";
import { useAuth } from "@clerk/clerk-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, CreditCard, IndianRupee, Wallet, Building } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api } from '@/services/api';
import { createOrder } from '@/services/orderService';

const CheckoutPage = () => {
  const { getToken, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // State management
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [orderError, setOrderError] = useState(null);
  const [formData, setFormData] = useState({
    name: user?.fullName || "",
    email: user?.emailAddresses?.[0]?.emailAddress || "",
    phone: "",
    address: "",
    city: "",
    state: "",
    country: "India", // Default country
    zipCode: "",
    paymentMethod: "razorpay",
    selectedPaymentMethod: "card" // Default to card for Razorpay
  });

  // Helper functions for calculations
  const calculateSubtotal = () => {
    return items.reduce((total, item) => total + item.price * item.quantity, 0);
  };

  const calculateShippingCost = () => {
    // Free shipping for orders above 1000
    return calculateSubtotal() > 1000 ? 0 : 50;
  };

  const calculateTax = () => {
    // 18% GST
    return calculateSubtotal() * 0.18;
  };

  const calculateTotal = () => {
    return calculateSubtotal() + calculateShippingCost() + calculateTax();
  };

  // Form validation
  const validateCheckoutForm = useCallback(() => {
    const requiredFields = [
      "name",
      "email",
      "phone",
      "address",
      "city",
      "state",
      "zipCode",
      "paymentMethod"
    ];

    // Check for empty required fields
    const emptyFields = requiredFields.filter(field => !formData[field]);
    if (emptyFields.length > 0) {
      toast.error(`Please fill in your ${emptyFields[0].replace(/([A-Z])/g, ' $1').toLowerCase()}`);
      return false;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast.error('Please enter a valid email address');
      return false;
    }

    // Validate phone number (10 digits)
    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(formData.phone)) {
      toast.error('Phone number must be 10 digits');
      return false;
    }

    // Validate pincode (6 digits)
    const pincodeRegex = /^\d{6}$/;
    if (!pincodeRegex.test(formData.zipCode)) {
      toast.error('Pincode must be 6 digits');
      return false;
    }

    return true;
  }, [formData]);

  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Initialize component
  useEffect(() => {
    const fetchCartItems = async () => {
      try {
        const token = await getToken();
        if (!token) {
          toast.error("Authentication failed. Please login again.");
          return;
        }

        const response = await api.get('/cart', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response || !response.success) {
          throw new Error(response?.error || 'Failed to fetch cart items');
        }

        // Map cart items to match the required format
        const cartItems = response.data.items.map((item) => ({
          ...item,
          _id: item.productId,
          quantity: item.quantity,
          price: item.price,
        }));

        setItems(cartItems);
      } catch (error) {
        console.error('Error fetching cart items:', error);
        toast.error('Failed to fetch cart items');
      }
    };

    const initialize = async () => {
      if (location.state?.items) {
        setItems(location.state.items);
      } else {
        await fetchCartItems();
      }

      // Pre-fill user info if available
      if (user) {
        setFormData(prev => ({
          ...prev,
          name: user.fullName || prev.name,
          email: user.emailAddresses?.[0]?.emailAddress || prev.email
        }));
      }
    };

    initialize();
  }, [location.state?.items, getToken, user]);

  // Handle checkout
  const handleCheckout = async () => {
    if (!validateCheckoutForm()) {
      return;
    }
    setLoading(true);
    setOrderError(null); // Clear any previous errors
    
    try {
      // Validate if we have items in the cart
      if (!items || !Array.isArray(items) || items.length === 0) {
        toast.error("Your cart is empty. Please add items before checkout.");
        setLoading(false);
        return;
      }
      
      // Get auth token
      let token;
      try {
        token = await getToken();
        if (!token) {
          throw new Error('No token returned');
        }
      } catch (authError) {
        console.error('Authentication error:', authError);
        toast.error("Authentication failed. Please login again.");
        setLoading(false);
        return;
      }

      // Debug: Log the items before processing
      console.log('Cart items before processing:', items);

      // Prepare order items with better error handling
      // Double-check that items is an array before mapping
      if (!Array.isArray(items) || items.length === 0) {
        console.error('Items is not an array or is empty before processing:', items);
        toast.error('Your cart is empty or invalid. Please add items and try again.');
        setLoading(false);
        return;
      }
      
      // Process and validate order items
      const orderItems = items
        .map((item) => {
          // Log each individual item for debugging
          console.log('Processing item:', JSON.stringify(item, null, 2));
          
          // Extract productId, ensuring it's a string
          let productId = item.productId || item._id;
          
          // Ensure we have all required fields
          if (!productId) {
            console.error('Missing product ID for item:', item);
            return null;
          }
          
          // Handle case where productId might be an object
          if (productId && typeof productId === 'object' && productId._id) {
            productId = productId._id; // Extract string ID from object
          }
          
          if (!productId) {
            console.error('Missing productId for item:', item);
            return null;
          }
          
          if (!item.name || !item.price || !item.quantity) {
            console.error('Missing required fields for item:', item);
            return null;
          }
          
          console.log('Using productId:', productId);
          
          const price = Number(item.price);
          const quantity = Number(item.quantity);
          
          if (isNaN(price) || price <= 0 || isNaN(quantity) || quantity <= 0) {
            console.error('Invalid price or quantity for item:', item);
            return null;
          }

          // Process image - ensure it's a string URL not an object
          let imageUrl = null;
          if (item.image) {
            if (typeof item.image === 'object' && item.image.url) {
              imageUrl = item.image.url;
            } else if (typeof item.image === 'string') {
              imageUrl = item.image;
            }
          } else if (item.images && item.images.length > 0) {
            const firstImage = item.images[0];
            if (typeof firstImage === 'object' && firstImage.url) {
              imageUrl = firstImage.url;
            } else if (typeof firstImage === 'string') {
              imageUrl = firstImage;
            }
          }
          
          console.log('Using image URL:', imageUrl);

          // Create and return the order item object
          const orderItem = {
            productId,
            name: item.name,
            quantity,
            price,
            totalPrice: price * quantity,
            image: imageUrl,
            variant: item.variant || null
          };
          
          console.log('Processed order item:', JSON.stringify(orderItem, null, 2));
          return orderItem;
        })
        .filter(item => item !== null); // Remove any invalid items

      // Verify we have valid order items after processing
      if (!orderItems || orderItems.length === 0) {
        console.error('No valid order items after processing');
        toast.error('Your cart is empty or contains invalid items. Please check your cart and try again.');
        setLoading(false);
        return;
      }
      
      // Verify all required fields are present in each item
      const invalidItems = orderItems.filter(item => {
        return !item.productId || !item.name || !item.quantity || !item.price || !item.totalPrice;
      });
      
      if (invalidItems.length > 0) {
        console.error('Found invalid items:', invalidItems);
        toast.error('Some items in your cart are invalid. Please remove them and try again.');
        setLoading(false);
        return;
      }
      
      console.log('Processed order items:', orderItems);

      // Map shipping address to match model structure
      const shippingAddressData = {
        type: "home",
        street: formData.address,
        city: formData.city,
        state: formData.state,
        country: formData.country,
        zipCode: formData.zipCode,
      };

      // Create order on backend
      const orderData = {
        items: orderItems.filter(item => item !== null), // Filter out any null items
        shippingAddress: {
          ...shippingAddressData,
          type: shippingAddressData.type || 'home' // Ensure type has a default
        },
        billingAddress: {
          ...shippingAddressData,
          type: shippingAddressData.type || 'home' // Ensure type has a default
        },
        payment: {
          method: formData.paymentMethod || 'cod', // Ensure method has a default
          status: "pending",
          amount: calculateTotal(),
          currency: "INR"
        },
        subtotal: calculateSubtotal(),
        shippingCost: calculateShippingCost(),
        tax: calculateTax(),
        total: calculateTotal(),
        status: 'pending', // Add status field
        shipping: {
          method: 'standard' // Add shipping method with default
        }
      };
      
      // Debug the final order data being sent
      console.log('Final orderData being sent to server:', JSON.stringify(orderData));

      // Create a variable to store order response outside the try-catch for later use
      let orderResponse;

      try {
        // Verify that the items array exists and is not empty
        if (!orderData.items || !Array.isArray(orderData.items) || orderData.items.length === 0) {
          console.error('Order items array is empty or invalid before sending to server');
          toast.error('Cannot create order: no items in cart');
          setLoading(false);
          return;
        }
        
        // Create order using the order service
        orderResponse = await createOrder(orderData);
        
        if (!orderResponse || !orderResponse.success) {
          throw new Error(orderResponse?.error || 'Failed to create order');
        }

        console.log("Order created successfully:", orderResponse);
        console.log("Order response structure:", JSON.stringify(orderResponse, null, 2));
        
        // If payment method is COD, navigate to success page
        if (formData.paymentMethod === "cod") {
          // Clear cart after successful order
          try {
            await api.post('/cart/clear', {}, {
              credentials: 'include'
            });
          } catch (err) {
            console.error("Error clearing cart:", err);
          }

          navigate("/order-success", {
            state: { orderId: orderResponse.data._id },
          });
          return;
        }
      } catch (error) {
        console.error("Order creation failed:", error);
        if (error.message.includes('AUTH_FAILED') || error.message.includes('TOKEN_VERIFICATION_FAILED')) {
          toast.error("Authentication failed. Please login again.");
          return;
        }
        setOrderError("Failed to create order: " + error.message);
        toast.error("Failed to create order: " + error.message);
        return;
      }

      // For online payment, create Razorpay order
      setPaymentLoading(true);
      
      try {
        // Create Razorpay order
        const paymentResponse = await api.post('/api/user/payments/create-order', {
          amount: calculateTotal(),
          currency: "INR",
          orderId: orderResponse.data._id,
          paymentMethod: formData.selectedPaymentMethod
        });

        console.log('Payment creation response:', paymentResponse);

        if (!paymentResponse.success || !paymentResponse.data || !paymentResponse.data.orderId) {
          console.error('Invalid payment response:', paymentResponse);
          throw new Error(paymentResponse.error || 'Invalid payment creation response from server');
        }

        const options = {
          key: import.meta.env.VITE_RAZORPAY_KEY_ID,
          amount: paymentResponse.data.amount,
          currency: paymentResponse.data.currency || 'INR',
          name: "Your Store Name",
          description: `Order #${orderResponse.data.orderNumber}`,
          order_id: paymentResponse.data.orderId,
          handler: async function (response) {
            console.log('Razorpay payment response:', response);
            try {
              // Verify that we have all required fields from Razorpay
              if (!response.razorpay_payment_id || !response.razorpay_order_id || !response.razorpay_signature) {
                console.error('Missing required payment verification fields:', {
                  hasPaymentId: !!response.razorpay_payment_id,
                  hasOrderId: !!response.razorpay_order_id,
                  hasSignature: !!response.razorpay_signature
                });
                throw new Error('Missing required payment verification fields');
              }

              // Log the verification request data
              const verificationData = {
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
                payment_method: formData.selectedPaymentMethod,
                order_id: orderResponse.data._id
              };
              console.log('Sending verification request with data:', verificationData);

              const verifyResponse = await api.post('/api/user/payments/verify', verificationData);

              if (!verifyResponse.success) {
                console.error('Payment verification failed:', verifyResponse);
                throw new Error(verifyResponse.error || 'Payment verification failed');
              }

              console.log('Payment verified successfully:', verifyResponse);

              // Clear cart after successful payment
              try {
                await api.post('/api/cart/clear');
              } catch (err) {
                console.error("Error clearing cart:", err);
              }

              // Navigate to success page
              navigate("/order-success", {
                state: { orderId: orderResponse.data._id },
              });
            } catch (error) {
              console.error("Payment verification failed:", error);
              toast.error("Payment verification failed: " + (error.response?.data?.error || error.message));
              setPaymentLoading(false);
            }
          },
          prefill: {
            name: formData.name,
            email: formData.email,
            contact: formData.phone,
          },
          theme: {
            color: "#3B82F6",
          },
          modal: {
            ondismiss: function() {
              toast.info("Payment cancelled");
              setPaymentLoading(false);
            }
          },
          notes: {
            orderId: orderResponse.data._id,
            orderNumber: orderResponse.data.orderNumber,
            userId: user?.id,
            paymentMethod: formData.selectedPaymentMethod
          }
        };

        try {
          const rzp = new window.Razorpay(options);
          
          rzp.on('payment.failed', function(response) {
            console.error('Payment failed:', response);
            console.error('Error details:', response.error);
            toast.error(`Payment failed: ${response.error.description || 'Please try again'}`);
            setPaymentLoading(false);
          });

          rzp.open();
          setPaymentLoading(false);
        } catch (error) {
          console.error('Error initializing Razorpay:', error);
          toast.error('Failed to initialize payment. Please try again.');
          setPaymentLoading(false);
        }
      } catch (error) {
        console.error("Payment creation failed:", error);
        toast.error("Failed to initiate payment: " + error.message);
        setPaymentLoading(false);
      }
    } catch (error) {
      console.error("Order creation failed:", error);
      toast.error("Failed to create order: " + error.message);
      setLoading(false);
    }
  };

  // Render payment method options based on main payment method
  const renderPaymentMethodOptions = () => {
    if (formData.paymentMethod === "razorpay") {
      return (
        <div className="space-y-2 mt-4">
          <Label>Select Payment Method</Label>
          <Select 
            value={formData.selectedPaymentMethod} 
            onValueChange={(value) => 
              setFormData(prev => ({ ...prev, selectedPaymentMethod: value }))
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Select payment method" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="card">
                <div className="flex items-center">
                  <CreditCard className="h-4 w-4 mr-2" />
                  Credit/Debit Card
                </div>
              </SelectItem>
              <SelectItem value="upi">
                <div className="flex items-center">
                  <Wallet className="h-4 w-4 mr-2" />
                  UPI
                </div>
              </SelectItem>
              <SelectItem value="netbanking">
                <div className="flex items-center">
                  <Building className="h-4 w-4 mr-2" />
                  Net Banking
                </div>
              </SelectItem>
              <SelectItem value="wallet">
                <div className="flex items-center">
                  <Wallet className="h-4 w-4 mr-2" />
                  Wallet
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="container mx-auto py-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Shipping Information Form */}
        <Card>
          <CardHeader>
            <CardTitle>Shipping Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Enter your full name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="Enter your email"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="Enter your phone number"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  placeholder="Enter your address"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    placeholder="Enter your city"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="state">State</Label>
                  <Input
                    id="state"
                    name="state"
                    value={formData.state}
                    onChange={handleInputChange}
                    placeholder="Enter your state"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="country">Country</Label>
                  <Input
                    id="country"
                    name="country"
                    value={formData.country}
                    onChange={handleInputChange}
                    placeholder="Enter your country"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="zipCode">ZIP Code</Label>
                  <Input
                    id="zipCode"
                    name="zipCode"
                    value={formData.zipCode}
                    onChange={handleInputChange}
                    placeholder="Enter your ZIP code"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Payment Method</Label>
                <RadioGroup
                  value={formData.paymentMethod}
                  onValueChange={(value) =>
                    setFormData((prev) => ({ 
                      ...prev, 
                      paymentMethod: value,
                      // Reset selectedPaymentMethod when changing main payment method
                      selectedPaymentMethod: value === "razorpay" ? "card" : ""
                    }))
                  }
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem key="razorpay" value="razorpay" id="razorpay" />
                    <Label htmlFor="razorpay" className="flex items-center">
                      <CreditCard className="h-4 w-4 mr-2" />
                      Online Payment
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem key="cod" value="cod" id="cod" />
                    <Label htmlFor="cod" className="flex items-center">
                      <IndianRupee className="h-4 w-4 mr-2" />
                      Cash on Delivery
                    </Label>
                  </div>
                </RadioGroup>
                
                {renderPaymentMethodOptions()}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Order Summary */}
        <Card>
          <CardHeader>
            <CardTitle>Order Summary</CardTitle>
          </CardHeader>
          <CardContent>
            {orderError && (
              <Alert variant="destructive" className="mb-4">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{orderError}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-4">
              {items.length === 0 ? (
                <div className="text-center py-4">
                  <p className="text-gray-500">Your cart is empty</p>
                </div>
              ) : (
                items.map((item) => (
                  <div key={item._id || item.id} className="flex justify-between items-center">
                    <div className="flex items-center">
                      {item.images && item.images[0] && (
                        <img 
                          src={item.images[0].url} 
                          alt={item.name} 
                          className="h-10 w-10 object-cover rounded mr-2"
                        />
                      )}
                      <span>{item.name}</span>
                    </div>
                    <span>
                      ₹{item.price.toFixed(2)} x {item.quantity}
                    </span>
                  </div>
                ))
              )}

              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>₹{calculateSubtotal().toFixed(2)}</span>
                </div>

                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span>₹{calculateShippingCost().toFixed(2)}</span>
                </div>

                <div className="flex justify-between">
                  <span>Tax (18%)</span>
                  <span>₹{calculateTax().toFixed(2)}</span>
                </div>

                <div className="border-t pt-2">
                  <div className="flex justify-between font-bold">
                    <span>Total</span>
                    <span>₹{calculateTotal().toFixed(2)}</span>
                  </div>
                </div>

                <Button
                  className="w-full"
                  onClick={handleCheckout}
                  disabled={loading || paymentLoading || items.length === 0}
                >
                  {loading || paymentLoading ? (
                    <span className="flex items-center justify-center">
                      <svg
                        className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      {paymentLoading ? "Processing Payment..." : "Processing..."}
                    </span>
                  ) : (
                    "Place Order"
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CheckoutPage;