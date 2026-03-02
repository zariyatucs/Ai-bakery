import { useState, useEffect } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../../components/ui/dialog';
import { CreditCard, DollarSign, CheckCircle, Clock, XCircle, Eye } from 'lucide-react';
import { toast } from 'sonner';
import { projectId, publicAnonKey } from '/utils/supabase/info';

const API_BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-2a0fd1a9`;

export const AdminPaymentsPage = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [methodFilter, setMethodFilter] = useState<string>('all');
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, []);

  useEffect(() => {
    filterOrders();
  }, [statusFilter, methodFilter, orders]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const authToken = localStorage.getItem('authToken');

      const response = await fetch(`${API_BASE_URL}/orders`, {
        headers: {
          'Authorization': `Bearer ${authToken}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setOrders(data.orders || []);
        setFilteredOrders(data.orders || []);
      } else {
        toast.error('Failed to fetch orders');
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast.error('Error fetching orders');
    } finally {
      setLoading(false);
    }
  };

  const filterOrders = () => {
    let filtered = orders;

    if (statusFilter !== 'all') {
      filtered = filtered.filter(order => order.paymentStatus === statusFilter);
    }

    if (methodFilter !== 'all') {
      filtered = filtered.filter(order => order.paymentMethod === methodFilter);
    }

    setFilteredOrders(filtered);
  };

  const viewOrder = (order: any) => {
    setSelectedOrder(order);
    setIsViewDialogOpen(true);
  };

  const verifyPayment = async (orderId: string, status: 'Paid' | 'Failed') => {
    try {
      setIsVerifying(true);
      const authToken = localStorage.getItem('authToken');

      const response = await fetch(`${API_BASE_URL}/payments/update`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          orderId,
          paymentStatus: status,
        }),
      });

      if (response.ok) {
        toast.success(`Payment ${status === 'Paid' ? 'verified' : 'rejected'} successfully`);
        fetchOrders();
        setIsViewDialogOpen(false);
      } else {
        toast.error('Failed to update payment status');
      }
    } catch (error) {
      console.error('Error verifying payment:', error);
      toast.error('Error verifying payment');
    } finally {
      setIsVerifying(false);
    }
  };

  const getPaymentStatusBadge = (status: string) => {
    switch (status) {
      case 'Paid':
        return <Badge className="bg-green-600">Paid</Badge>;
      case 'Pending':
        return <Badge className="bg-yellow-600">Pending</Badge>;
      case 'Failed':
        return <Badge className="bg-red-600">Failed</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getPaymentMethodBadge = (method: string) => {
    switch (method) {
      case 'cash':
        return <Badge variant="outline">Cash</Badge>;
      case 'bank_transfer':
        return <Badge variant="outline">Bank Transfer</Badge>;
      case 'card':
        return <Badge variant="outline">Card</Badge>;
      case 'online':
        return <Badge variant="outline">Online</Badge>;
      default:
        return <Badge variant="secondary">{method}</Badge>;
    }
  };

  const getPaymentStats = () => {
    const totalRevenue = orders
      .filter(o => o.paymentStatus === 'Paid')
      .reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    
    const pendingAmount = orders
      .filter(o => o.paymentStatus === 'Pending')
      .reduce((sum, o) => sum + (o.totalAmount || 0), 0);

    const paidCount = orders.filter(o => o.paymentStatus === 'Paid').length;
    const pendingCount = orders.filter(o => o.paymentStatus === 'Pending').length;

    return { totalRevenue, pendingAmount, paidCount, pendingCount };
  };

  const stats = getPaymentStats();

  return (
    <AdminLayout>
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Payment Tracking</h1>
            <p className="text-gray-600">Monitor and verify all payments</p>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Revenue</p>
                  <p className="text-2xl font-bold">₦{stats.totalRevenue.toLocaleString()}</p>
                </div>
                <DollarSign className="w-10 h-10 text-green-400" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Pending Amount</p>
                  <p className="text-2xl font-bold">₦{stats.pendingAmount.toLocaleString()}</p>
                </div>
                <Clock className="w-10 h-10 text-yellow-400" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Paid Orders</p>
                  <p className="text-2xl font-bold">{stats.paidCount}</p>
                </div>
                <CheckCircle className="w-10 h-10 text-green-400" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Pending Verification</p>
                  <p className="text-2xl font-bold">{stats.pendingCount}</p>
                </div>
                <CreditCard className="w-10 h-10 text-yellow-400" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters and Table */}
        <Card>
          <CardHeader>
            <CardTitle>Payment History</CardTitle>
            <CardDescription>View and verify all payment transactions</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Button
                variant={statusFilter === 'all' ? 'default' : 'outline'}
                onClick={() => setStatusFilter('all')}
              >
                All
              </Button>
              <Button
                variant={statusFilter === 'Pending' ? 'default' : 'outline'}
                onClick={() => setStatusFilter('Pending')}
              >
                Pending
              </Button>
              <Button
                variant={statusFilter === 'Paid' ? 'default' : 'outline'}
                onClick={() => setStatusFilter('Paid')}
              >
                Paid
              </Button>
              <Button
                variant={statusFilter === 'Failed' ? 'default' : 'outline'}
                onClick={() => setStatusFilter('Failed')}
              >
                Failed
              </Button>
              <div className="border-l mx-2"></div>
              <Button
                variant={methodFilter === 'all' ? 'default' : 'outline'}
                onClick={() => setMethodFilter('all')}
              >
                All Methods
              </Button>
              <Button
                variant={methodFilter === 'bank_transfer' ? 'default' : 'outline'}
                onClick={() => setMethodFilter('bank_transfer')}
              >
                Bank Transfer
              </Button>
              <Button
                variant={methodFilter === 'cash' ? 'default' : 'outline'}
                onClick={() => setMethodFilter('cash')}
              >
                Cash
              </Button>
            </div>

            {loading ? (
              <div className="text-center py-8">
                <p className="text-gray-600">Loading payments...</p>
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="text-center py-8">
                <CreditCard className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                <p className="text-gray-600">No payments found</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order ID</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Method</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredOrders.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell className="font-medium">
                          #{order.id.slice(-8).toUpperCase()}
                        </TableCell>
                        <TableCell>{order.customerName}</TableCell>
                        <TableCell className="font-bold">
                          ₦{order.totalAmount.toLocaleString()}
                        </TableCell>
                        <TableCell>{getPaymentMethodBadge(order.paymentMethod)}</TableCell>
                        <TableCell>{getPaymentStatusBadge(order.paymentStatus)}</TableCell>
                        <TableCell>
                          {new Date(order.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => viewOrder(order)}
                          >
                            <Eye className="w-4 h-4 mr-2" />
                            View
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* View Payment Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Payment Details</DialogTitle>
            <DialogDescription>Verify and manage payment transaction</DialogDescription>
          </DialogHeader>

          {selectedOrder && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Order ID</p>
                  <p className="font-bold">#{selectedOrder.id.slice(-8).toUpperCase()}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Customer Name</p>
                  <p className="font-bold">{selectedOrder.customerName}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Phone Number</p>
                  <p className="font-bold">{selectedOrder.phoneNumber}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Amount</p>
                  <p className="font-bold text-lg text-amber-600">
                    ₦{selectedOrder.totalAmount.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Payment Method</p>
                  <div className="mt-1">{getPaymentMethodBadge(selectedOrder.paymentMethod)}</div>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Payment Status</p>
                  <div className="mt-1">{getPaymentStatusBadge(selectedOrder.paymentStatus)}</div>
                </div>
              </div>

              {selectedOrder.paymentMethod === 'bank_transfer' && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="font-semibold mb-2">Bank Transfer Details</h4>
                  <div className="space-y-1 text-sm">
                    <p><strong>Account Number:</strong> 3003500607</p>
                    <p><strong>Bank Name:</strong> Kuda Microfinance Bank</p>
                    <p><strong>Account Name:</strong> Aishraout Bakery (Fatima Zariyatu Aminu)</p>
                  </div>
                </div>
              )}

              <div className="border-t pt-4">
                <p className="text-sm text-gray-600 mb-2">Order Items</p>
                <div className="space-y-2">
                  {selectedOrder.items?.map((item: any, index: number) => (
                    <div key={index} className="flex justify-between text-sm">
                      <span>{item.name} x {item.quantity}</span>
                      <span className="font-medium">₦{(item.price * item.quantity).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {selectedOrder?.paymentStatus === 'Pending' && (
            <DialogFooter className="gap-2">
              <Button
                variant="outline"
                onClick={() => verifyPayment(selectedOrder.id, 'Failed')}
                disabled={isVerifying}
              >
                <XCircle className="w-4 h-4 mr-2" />
                Reject Payment
              </Button>
              <Button
                onClick={() => verifyPayment(selectedOrder.id, 'Paid')}
                disabled={isVerifying}
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                Verify Payment
              </Button>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};
