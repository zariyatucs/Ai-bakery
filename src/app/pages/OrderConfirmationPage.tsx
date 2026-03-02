import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router';
import { Header } from '../components/Header';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { useCart } from '../contexts/CartContext';
import { authService } from '../services/auth';
import { ordersApi } from '../services/api';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';
import { toast } from 'sonner';
import { CheckCircle, Package, MapPin, Phone, User, Loader2, Trash2, ArrowLeft } from 'lucide-react';

export const OrderConfirmationPage = () => {
  const navigate = useNavigate();
  const { items, getTotalAmount, clearCart, removeFromCart } = useCart();
  const [loading, setLoading] = useState(false);
  const [loadingUser, setLoadingUser] = useState(true);
  
  // Customer information
  const [customerName, setCustomerName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'online' | 'cod'>('cod');
  const [useGPS, setUseGPS] = useState(false);
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const authToken = localStorage.getItem('authToken');
      
      if (!authToken) {
        // User not logged in, redirect to auth
        toast.error('Please log in to continue');
        navigate('/customer-auth');
        return;
      }

      // Get user profile to pre-fill form
      const user = await authService.getCurrentUser();
      
      if (user) {
        setCustomerName(user.name || '');
        setPhoneNumber(user.phone || '');
        setAddress(user.address || '');
      }
    } catch (error) {
      console.error('Failed to load user data:', error);
    } finally {
      setLoadingUser(false);
    }
  };

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      return;
    }

    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(position.coords.latitude);
        setLongitude(position.coords.longitude);
        setUseGPS(true);
        toast.success('GPS location captured successfully');
        setLoading(false);
      },
      (error) => {
        console.error('Error getting location:', error);
        toast.error('Failed to get your location. Please enable location services.');
        setLoading(false);
      }
    );
  };

  const handleConfirmOrder = async () => {
    if (!customerName || !phoneNumber || !address) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (items.length === 0) {
      toast.error('Your cart is empty');
      navigate('/menu');
      return;
    }

    setLoading(true);

    try {
      // Prepare order items
      const orderItems = items.map(item => ({
        name: item.name,
        quantity: item.quantity,
        price: item.price,
      }));

      // Create order
      const orderData = {
        customerName,
        phoneNumber,
        address,
        latitude: useGPS ? latitude : null,
        longitude: useGPS ? longitude : null,
        items: orderItems,
        totalAmount: getTotalAmount(),
        paymentMethod: paymentMethod === 'online' ? 'online' : 'Cash on Delivery',
      };

      const response = await ordersApi.create(orderData);

      if (response.success) {
        // Clear cart
        clearCart();
        
        // Clear pending order from localStorage
        localStorage.removeItem('pendingOrder');
        
        toast.success('Order placed successfully!');
        
        // Navigate to success page with order ID
        navigate(`/order-success/${response.order.id}`);
      } else {
        toast.error('Failed to place order');
      }
    } catch (error: any) {
      console.error('Failed to place order:', error);
      toast.error(error.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  if (loadingUser) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex justify-center items-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="container mx-auto px-4 py-20 text-center">
          <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Your cart is empty</h2>
          <p className="text-gray-600 mb-6">Add some items to your cart to place an order</p>
          <Link to="/menu">
            <Button className="bg-amber-600 hover:bg-amber-700">
              Browse Menu
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-white py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <Link to="/menu" className="inline-flex items-center text-gray-600 hover:text-amber-600 mb-6">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Menu
        </Link>

        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Review Your Order</h1>
          <p className="text-gray-600">Confirm your details and complete your order</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Order Items - 2 columns */}
          <div className="md:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Your Items</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {items.map((item) => (
                  <div key={item.productId} className="flex items-center gap-4 pb-4 border-b last:border-0">
                    <div className="w-20 h-20 rounded overflow-hidden flex-shrink-0">
                      <ImageWithFallback
                        src={item.image || 'https://images.unsplash.com/photo-1746959482020-e4f61eefba28?w=100'}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <p className="font-bold">{item.name}</p>
                      <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                      <p className="text-amber-600 font-bold">₦{(item.price * item.quantity).toLocaleString()}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFromCart(item.productId)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}

                <div className="flex justify-between items-center pt-4 border-t font-bold text-xl">
                  <span>Total Amount:</span>
                  <span className="text-amber-600">₦{getTotalAmount().toLocaleString()}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Delivery Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="customerName">Full Name *</Label>
                  <div className="relative mt-1">
                    <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      id="customerName"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="John Doe"
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="phoneNumber">Phone Number *</Label>
                  <div className="relative mt-1">
                    <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      id="phoneNumber"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="+234 xxx xxx xxxx"
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="address">Delivery Address *</Label>
                  <div className="relative mt-1">
                    <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      id="address"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Enter your delivery address"
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleGetLocation}
                    className="w-full"
                    disabled={loading}
                  >
                    <MapPin className="w-4 h-4 mr-2" />
                    {useGPS ? '✓ GPS Location Shared' : 'Share GPS Location (Optional)'}
                  </Button>
                  {useGPS && latitude && longitude && (
                    <p className="text-xs text-green-600 mt-2 text-center">
                      Location: {latitude.toFixed(6)}, {longitude.toFixed(6)}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Payment Summary - 1 column */}
          <div className="md:col-span-1">
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle>Payment Method</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="paymentMethod">Select Payment *</Label>
                  <Select value={paymentMethod} onValueChange={(value: 'online' | 'cod') => setPaymentMethod(value)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cod">Cash on Delivery</SelectItem>
                      <SelectItem value="online">Online Payment</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="pt-4 border-t space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Subtotal:</span>
                    <span className="font-semibold">₦{getTotalAmount().toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Delivery:</span>
                    <span className="font-semibold text-green-600">FREE</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold pt-2 border-t">
                    <span>Total:</span>
                    <span className="text-amber-600">₦{getTotalAmount().toLocaleString()}</span>
                  </div>
                </div>

                <Button
                  onClick={handleConfirmOrder}
                  disabled={loading}
                  className="w-full bg-amber-600 hover:bg-amber-700"
                  size="lg"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Confirm Order
                    </>
                  )}
                </Button>

                <p className="text-xs text-gray-500 text-center">
                  By confirming, you agree to our terms and conditions
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};