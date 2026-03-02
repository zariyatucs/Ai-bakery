import { useEffect, useState } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../components/ui/dialog';
import { ordersApi, deliveryApi } from '../../services/api';
import { toast } from 'sonner';
import { Loader2, MapPin, Phone, User, Package, Eye } from 'lucide-react';

export const AdminOrdersPage = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [deliveryPersonnel, setDeliveryPersonnel] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [selectedDeliveryPerson, setSelectedDeliveryPerson] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [ordersResponse, deliveryResponse] = await Promise.all([
        ordersApi.getAll(),
        deliveryApi.getPersonnel(),
      ]);
      setOrders(ordersResponse.orders || []);
      setDeliveryPersonnel(deliveryResponse.deliveryPersonnel || []);
    } catch (error) {
      console.error('Failed to load data:', error);
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const handleAssignDelivery = async () => {
    if (!selectedOrder || !selectedDeliveryPerson) {
      toast.error('Please select a delivery person');
      return;
    }

    try {
      await deliveryApi.assignDelivery(selectedOrder.id, selectedDeliveryPerson);
      toast.success('Delivery assigned successfully');
      setAssignDialogOpen(false);
      setSelectedDeliveryPerson('');
      loadData();
    } catch (error: any) {
      console.error('Failed to assign delivery:', error);
      toast.error(error.message || 'Failed to assign delivery');
    }
  };

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      'Pending': 'bg-yellow-500',
      'Assigned': 'bg-blue-500',
      'Delivered': 'bg-green-500',
    };
    return <Badge className={colors[status] || 'bg-gray-500'}>{status}</Badge>;
  };

  const getPaymentBadge = (status: string) => {
    const colors: Record<string, string> = {
      'Pending': 'bg-orange-500',
      'Paid': 'bg-green-500',
      'Failed': 'bg-red-500',
    };
    return <Badge className={colors[status] || 'bg-gray-500'}>{status}</Badge>;
  };

  const openGoogleMaps = (lat: number, lng: number) => {
    window.open(`https://www.google.com/maps?q=${lat},${lng}`, '_blank');
  };

  return (
    <AdminLayout>
      <div>
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">Orders Management</h1>
          <Button onClick={loadData} variant="outline">
            Refresh
          </Button>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
          </div>
        ) : orders.length === 0 ? (
          <Card>
            <CardContent className="py-20 text-center">
              <p className="text-gray-600">No orders yet</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <Card key={order.id}>
                <CardContent className="p-6">
                  <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Order Info */}
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Order ID</p>
                      <p className="font-mono font-semibold text-sm">{order.id.slice(0, 12)}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    {/* Customer Info */}
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Customer</p>
                      <p className="font-semibold flex items-center gap-1">
                        <User className="w-4 h-4" />
                        {order.customerName}
                      </p>
                      <p className="text-sm flex items-center gap-1 text-gray-600">
                        <Phone className="w-3 h-3" />
                        {order.phoneNumber}
                      </p>
                    </div>

                    {/* Status */}
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Status</p>
                      <div className="space-y-1">
                        {getStatusBadge(order.orderStatus)}
                        {getPaymentBadge(order.paymentStatus)}
                      </div>
                      <p className="text-sm font-bold text-amber-600 mt-1">₦{order.totalAmount}</p>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedOrder(order)}
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        Details
                      </Button>
                      
                      {order.latitude && order.longitude && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openGoogleMaps(order.latitude, order.longitude)}
                        >
                          <MapPin className="w-4 h-4 mr-1" />
                          View Location
                        </Button>
                      )}
                      
                      {order.orderStatus === 'Pending' && (
                        <Button
                          size="sm"
                          className="bg-amber-600 hover:bg-amber-700"
                          onClick={() => {
                            setSelectedOrder(order);
                            setAssignDialogOpen(true);
                          }}
                        >
                          <Package className="w-4 h-4 mr-1" />
                          Assign Delivery
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Order Details Dialog */}
        <Dialog open={!!selectedOrder && !assignDialogOpen} onOpenChange={(open) => !open && setSelectedOrder(null)}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Order Details</DialogTitle>
            </DialogHeader>
            
            {selectedOrder && (
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">Customer Information</h3>
                  <div className="bg-gray-50 p-3 rounded space-y-1">
                    <p><strong>Name:</strong> {selectedOrder.customerName}</p>
                    <p><strong>Phone:</strong> {selectedOrder.phoneNumber}</p>
                    <p><strong>Address:</strong> {selectedOrder.address}</p>
                    {selectedOrder.latitude && selectedOrder.longitude && (
                      <p className="text-green-600 text-sm">✓ GPS Location available</p>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-2">Order Items</h3>
                  <div className="space-y-2">
                    {selectedOrder.items.map((item: any, index: number) => (
                      <div key={index} className="flex justify-between items-center bg-gray-50 p-2 rounded">
                        <span>{item.name} × {item.quantity}</span>
                        <span className="font-bold">₦{item.price * item.quantity}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between items-center pt-3 border-t mt-3 font-bold text-lg">
                    <span>Total</span>
                    <span className="text-amber-600">₦{selectedOrder.totalAmount}</span>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-2">Order Status</h3>
                  <div className="bg-gray-50 p-3 rounded space-y-1">
                    <p><strong>Order Status:</strong> {selectedOrder.orderStatus}</p>
                    <p><strong>Payment Status:</strong> {selectedOrder.paymentStatus}</p>
                    <p><strong>Payment Method:</strong> {selectedOrder.paymentMethod}</p>
                  </div>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Assign Delivery Dialog */}
        <Dialog open={assignDialogOpen} onOpenChange={setAssignDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Assign Delivery Personnel</DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-600 mb-2">Select a delivery person for this order:</p>
                <Select value={selectedDeliveryPerson} onValueChange={setSelectedDeliveryPerson}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose delivery person" />
                  </SelectTrigger>
                  <SelectContent>
                    {deliveryPersonnel.map((person) => (
                      <SelectItem key={person.id} value={person.id}>
                        {person.name} ({person.email})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {deliveryPersonnel.length === 0 && (
                  <p className="text-sm text-red-600 mt-2">
                    No delivery personnel available. Please create delivery accounts first.
                  </p>
                )}
              </div>

              <div className="flex gap-3">
                <Button
                  onClick={handleAssignDelivery}
                  className="flex-1 bg-amber-600 hover:bg-amber-700"
                  disabled={!selectedDeliveryPerson}
                >
                  Assign
                </Button>
                <Button variant="outline" onClick={() => setAssignDialogOpen(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
};