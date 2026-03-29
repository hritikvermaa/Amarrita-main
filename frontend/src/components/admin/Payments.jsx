import React, { useState, useEffect } from 'react';
import { Search, Eye, RefreshCw, XCircle, CreditCard } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';
import AdminLayout from './AdminLayout';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const Payments = () => {
  const [payments, setPayments] = useState([]);
  const [filteredPayments, setFilteredPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('all');
  const [subscriptionStatusFilter, setSubscriptionStatusFilter] = useState('all');

  useEffect(() => {
    fetchPayments();
  }, []);

  useEffect(() => {
    filterPayments();
    // eslint-disable-next-line
  }, [searchTerm, paymentStatusFilter, subscriptionStatusFilter, payments]);

  const fetchPayments = async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/admin/payments`, {
        // withCredentials: true (disabled due to CORS)
      });
      if (response.data.success) {
        setPayments(response.data.payments);
      }
    } catch (error) {
      console.error('Error fetching payments:', error);
      toast.error('Failed to fetch payments');
      if (error.response?.status === 401) {
        window.location.reload();
      }
    } finally {
      setLoading(false);
    }
  };

  const filterPayments = () => {
    let filtered = payments;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (payment) =>
          payment.studentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          payment.parentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          payment.phone?.includes(searchTerm)
      );
    }

    // Payment status filter
    if (paymentStatusFilter !== 'all') {
      filtered = filtered.filter((payment) => payment.paymentStatus === paymentStatusFilter);
    }

    // Subscription status filter
    if (subscriptionStatusFilter !== 'all') {
      filtered = filtered.filter((payment) => payment.subscriptionStatus === subscriptionStatusFilter);
    }

    setFilteredPayments(filtered);
  };

  const getPaymentStatusBadge = (status) => {
    const styles = {
      paid: 'bg-green-100 text-green-700 border-green-200',
      pending: 'bg-orange-100 text-orange-700 border-orange-200',
      created: 'bg-blue-100 text-blue-700 border-blue-200',
      failed: 'bg-red-100 text-red-700 border-red-200'
    };
    return (
      <Badge className={`${styles[status] || 'bg-gray-100 text-gray-700'} font-semibold border`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const getSubscriptionStatusBadge = (status) => {
    const styles = {
      active: 'bg-green-100 text-green-700 border-green-200',
      inactive: 'bg-gray-100 text-gray-700 border-gray-200',
      cancelled: 'bg-red-100 text-red-700 border-red-200',
      paused: 'bg-orange-100 text-orange-700 border-orange-200'
    };
    return (
      <Badge className={`${styles[status] || 'bg-gray-100 text-gray-700'} font-semibold border`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const getRowClass = (payment) => {
    if (payment.paymentStatus === 'failed') {
      return 'bg-red-50 hover:bg-red-100';
    }
    return 'hover:bg-gray-50';
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-IN', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
      });
    } catch {
      return 'N/A';
    }
  };

  const calculateNextBilling = (paidAt) => {
    if (!paidAt) return 'N/A';
    try {
      const paidDate = new Date(paidAt);
      paidDate.setMonth(paidDate.getMonth() + 1);
      return formatDate(paidDate.toISOString());
    } catch {
      return 'N/A';
    }
  };

  if (loading) {
    return (
      <AdminLayout activePage="payments">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout activePage="payments">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Payments & Subscriptions</h1>
          <p className="text-gray-600 mt-2">Track Razorpay payments and subscription status</p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                placeholder="Search by name or phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <select
              value={paymentStatusFilter}
              onChange={(e) => setPaymentStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Payment Status</option>
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
              <option value="created">Created</option>
              <option value="failed">Failed</option>
            </select>
            <select
              value={subscriptionStatusFilter}
              onChange={(e) => setSubscriptionStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Subscription Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Payments</p>
                <p className="text-2xl font-bold text-gray-900">{payments.length}</p>
              </div>
              <CreditCard className="w-8 h-8 text-blue-500" />
            </div>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Successful</p>
                <p className="text-2xl font-bold text-green-600">
                  {payments.filter((p) => p.paymentStatus === 'paid').length}
                </p>
              </div>
              <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                <span className="text-green-600 font-bold">✓</span>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-orange-600">
                  {payments.filter((p) => p.paymentStatus === 'pending' || p.paymentStatus === 'created').length}
                </p>
              </div>
              <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                <span className="text-orange-600 font-bold">⏳</span>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Failed</p>
                <p className="text-2xl font-bold text-red-600">
                  {payments.filter((p) => p.paymentStatus === 'failed').length}
                </p>
              </div>
              <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                <span className="text-red-600 font-bold">✕</span>
              </div>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Student Name</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Parent Name</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Phone</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Subscription ID</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Payment Status</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Subscription</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Next Billing</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Amount</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredPayments.length === 0 ? (
                  <tr>
                    <td colSpan="9" className="px-6 py-8 text-center text-gray-500">
                      No payments found
                    </td>
                  </tr>
                ) : (
                  filteredPayments.map((payment) => (
                    <tr key={payment.id} className={getRowClass(payment)}>
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{payment.studentName}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{payment.parentName}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{payment.phone}</td>
                      <td className="px-6 py-4 text-sm text-gray-600 font-mono text-xs">
                        {payment.subscriptionId?.substring(0, 20)}...
                      </td>
                      <td className="px-6 py-4">{getPaymentStatusBadge(payment.paymentStatus)}</td>
                      <td className="px-6 py-4">{getSubscriptionStatusBadge(payment.subscriptionStatus)}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {calculateNextBilling(payment.paidAt)}
                      </td>
                      <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                        ₹{payment.amount.toLocaleString()}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="flex items-center gap-1"
                            onClick={() => toast.info(`Viewing details for ${payment.studentName}`)}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          {payment.paymentStatus === 'failed' && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="flex items-center gap-1 text-orange-600 hover:text-orange-700"
                              onClick={() => toast.info('Retry payment feature coming soon')}
                            >
                              <RefreshCw className="w-4 h-4" />
                            </Button>
                          )}
                          {payment.subscriptionStatus === 'active' && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="flex items-center gap-1 text-red-600 hover:text-red-700"
                              onClick={() => toast.info('Cancel subscription feature coming soon')}
                            >
                              <XCircle className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default Payments;
