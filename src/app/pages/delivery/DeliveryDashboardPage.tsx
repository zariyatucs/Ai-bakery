import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { authService } from '../../services/auth';
import { authApi, deliveryApi } from '../../services/api';
import { toast } from 'sonner';
import { MapPin, Phone, User, Package, CheckCircle, Loader2, LogOut, Truck } from 'lucide-react';

export const DeliveryDashboardPage = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [deliveries, setDeliveries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingDelivery, setUpdatingDelivery] = useState<string | null>(null);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const session = await authService.getSession();
      if (!session) {
        navigate('/delivery/login');
        return;
      }

      const userResponse = await authApi.getCurrentUser();
      if (userResponse.user.role !== 'delivery') {
        toast.error('Access denied. Delivery credentials required.');
        navigate('/delivery/login');
        return;
      }

      setUser(userResponse.user);
      loadDeliveries();
    } catch (error) {
      console.error('Auth check error:', error);
      navigate('/delivery/login');
    }
  };

  const loadDeliveries = async () => {
    try {
      setLoading(true);
      const response = await deliveryApi.getMyDeliveries();
      setDeliveries(response.deliveries || []);
    } catch (error) {
      console.error('Failed to load deliveries:', error);
      toast.error('Failed to load deliveries');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsDelivered = async (deliveryId: string) => {
    if (!confirm('Mark this delivery as completed?')) {
      return;
    }

    try {
      setUpdatingDelivery(deliveryId);
      await deliveryApi.updateStatus(deliveryId, 'Delivered');
      toast.success('Delivery marked as completed');
      loadDeliveries();
    } catch (error: any) {
      console.error('Failed to update delivery:', error);
      toast.error(error.message || 'Failed to update delivery');
    } finally {
      setUpdatingDelivery(null);
    }
  };

  const handleLogout = async () => {
    try {
      await authService.signOut();
      toast.success('Logged out successfully');
      navigate('/delivery/login');
    } catch (error) {
      console.error('Logout error:', error);
      toast.error('Logout failed');
    }
  };

  const openGoogleMaps = (lat: number, lng: number, address: string) => {
    // Open in Google Maps with navigation
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`, '_blank');
  };

  if (loading && !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  const pendingDeliveries = deliveries.filter(d => d.deliveryStatus !== 'Delivered');
  const completedDeliveries = deliveries.filter(d => d.deliveryStatus === 'Delivered');

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center space-x-2">
              <Truck className="w-6 h-6 text-blue-600" />
              <div>
                <h1 className="text-xl font-bold text-blue-600">Delivery Dashboard</h1>
                <p className="text-xs text-gray-600">Aishraut Bakery</p>
              </div>
            </Link>

            <div className="flex items-center space-x-4">
              <div className="hidden md:block text-right">
                <p className="text-sm font-semibold">{user?.name}</p>
                <p className="text-xs text-gray-600">{user?.email}</p>
              </div>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Deliveries</p>
                  <p className="text-2xl font-bold">{deliveries.length}</p>
                </div>
                <Package className="w-10 h-10 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Pending</p>
                  <p className="text-2xl font-bold text-orange-600">{pendingDeliveries.length}</p>
                </div>
                <Truck className="w-10 h-10 text-orange-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Completed</p>
                  <p className="text-2xl font-bold text-green-600">{completedDeliveries.length}</p>
                </div>
                <CheckCircle className="w-10 h-10 text-green-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Deliveries List */}
        <div className="space-y-6">
          {/* Pending Deliveries */}
          {pendingDeliveries.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold mb-4">Pending Deliveries</h2>
              <div className="space-y-4">
                {pendingDeliveries.map((delivery) => (
                  <Card key={delivery.id} className="border-l-4 border-l-orange-500">
                    <CardContent className="p-6">
                      <div className="grid md:grid-cols-2 gap-6">
                        <div className="space-y-3">
                          <div>
                            <p className="text-sm text-gray-600">Order ID</p>
                            <p className="font-mono font-semibold">{delivery.order?.id.slice(0, 12)}</p>
                          </div>

                          <div className="flex items-start gap-2">
                            <User className="w-4 h-4 text-gray-400 mt-1" />
                            <div>
                              <p className="text-sm text-gray-600">Customer</p>
                              <p className="font-semibold">{delivery.order?.customerName}</p>
                            </div>
                          </div>

                          <div className="flex items-start gap-2">
                            <Phone className="w-4 h-4 text-gray-400 mt-1" />
                            <div>
                              <p className="text-sm text-gray-600">Phone</p>
                              <p className="font-semibold">{delivery.order?.phoneNumber}</p>
                            </div>
                          </div>

                          <div className="flex items-start gap-2">
                            <MapPin className="w-4 h-4 text-gray-400 mt-1" />
                            <div>
                              <p className="text-sm text-gray-600">Address</p>
                              <p className="font-semibold">{delivery.order?.address}</p>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-3">
                          <div>
                            <p className="text-sm text-gray-600 mb-2">Order Items</p>
                            <div className="space-y-1">
                              {delivery.order?.items.map((item: any, index: number) => (
                                <p key={index} className="text-sm">
                                  {item.name} × {item.quantity}
                                </p>
                              ))}
                            </div>
                            <p className="font-bold text-lg text-amber-600 mt-2">
                              Total: ₦{delivery.order?.totalAmount}
                            </p>
                          </div>

                          <div className="flex flex-col gap-2">
                            {delivery.order?.latitude && delivery.order?.longitude && (
                              <Button
                                className="bg-blue-600 hover:bg-blue-700"
                                onClick={() => openGoogleMaps(
                                  delivery.order.latitude,
                                  delivery.order.longitude,
                                  delivery.order.address
                                )}
                              >
                                <MapPin className="w-4 h-4 mr-2" />
                                Navigate to Location
                              </Button>
                            )}

                            <Button
                              className="bg-green-600 hover:bg-green-700"
                              onClick={() => handleMarkAsDelivered(delivery.id)}
                              disabled={updatingDelivery === delivery.id}
                            >
                              {updatingDelivery === delivery.id ? (
                                <>
                                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                  Updating...
                                </>
                              ) : (
                                <>
                                  <CheckCircle className="w-4 h-4 mr-2" />
                                  Mark as Delivered
                                </>
                              )}
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Completed Deliveries */}
          {completedDeliveries.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold mb-4">Completed Deliveries</h2>
              <div className="space-y-4">
                {completedDeliveries.map((delivery) => (
                  <Card key={delivery.id} className="border-l-4 border-l-green-500 opacity-75">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold">{delivery.order?.customerName}</p>
                          <p className="text-sm text-gray-600">{delivery.order?.address}</p>
                          <Badge className="bg-green-500 mt-2">Delivered</Badge>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-amber-600">₦{delivery.order?.totalAmount}</p>
                          <p className="text-xs text-gray-500">
                            {new Date(delivery.updatedAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* No Deliveries */}
          {deliveries.length === 0 && !loading && (
            <Card>
              <CardContent className="py-20 text-center">
                <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">No deliveries assigned yet</p>
                <p className="text-sm text-gray-500 mt-2">Check back later for new assignments</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};