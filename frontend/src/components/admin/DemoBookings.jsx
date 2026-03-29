import React, { useState, useEffect } from 'react';
import { Search, CheckCircle, ArrowRight } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';
import AdminLayout from './AdminLayout';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const DemoBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [filteredBookings, setFilteredBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchBookings();
  }, []);

  useEffect(() => {
    filterBookings();
  }, [searchTerm, statusFilter, bookings]);

  const fetchBookings = async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/demo-bookings`, {
        withCredentials: true
      });
      if (response.data.success) {
        setBookings(response.data.bookings);
      }
    } catch (error) {
      console.error('Error fetching bookings:', error);
      toast.error('Failed to fetch bookings');
      if (error.response?.status === 401) {
        window.location.reload();
      }
    } finally {
      setLoading(false);
    }
  };

  const filterBookings = () => {
    let filtered = bookings;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (booking) =>
          booking.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          booking.parentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          booking.phone.includes(searchTerm)
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter((booking) => booking.status === statusFilter);
    }

    setFilteredBookings(filtered);
  };

  const handleMarkCompleted = async (bookingId) => {
    try {
      await axios.patch(
        `${BACKEND_URL}/api/admin/demo-bookings/${bookingId}?status=completed`,
        {},
        { withCredentials: true }
      );
      toast.success('Booking marked as completed');
      fetchBookings();
    } catch (error) {
      console.error('Error updating booking:', error);
      toast.error('Failed to update booking');
    }
  };

  const handleConvertToEnrollment = async (bookingId) => {
    try {
      await axios.post(
        `${BACKEND_URL}/api/admin/convert-to-enrollment?booking_id=${bookingId}`,
        {},
        { withCredentials: true }
      );
      toast.success('Successfully converted to enrollment!');
      fetchBookings();
    } catch (error) {
      console.error('Error converting booking:', error);
      toast.error('Failed to convert booking');
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      pending: 'bg-orange-100 text-orange-700',
      completed: 'bg-green-100 text-green-700',
      converted: 'bg-blue-100 text-blue-700'
    };
    return (
      <Badge className={`${styles[status] || 'bg-gray-100 text-gray-700'} font-semibold`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  if (loading) {
    return (
      <AdminLayout activePage="demos">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout activePage="demos">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Demo Bookings</h1>
          <p className="text-gray-600 mt-2">Manage and convert demo bookings</p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                placeholder="Search by name or phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
              <option value="converted">Converted</option>
            </select>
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
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Class</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Time Slot</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Status</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredBookings.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-8 text-center text-gray-500">
                      No bookings found
                    </td>
                  </tr>
                ) : (
                  filteredBookings.map((booking) => (
                    <tr key={booking.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{booking.studentName}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{booking.parentName}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{booking.phone}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{booking.grade}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{booking.timeSlot}</td>
                      <td className="px-6 py-4">{getStatusBadge(booking.status)}</td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          {booking.status === 'pending' && (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleMarkCompleted(booking.id)}
                                className="flex items-center gap-1"
                              >
                                <CheckCircle className="w-4 h-4" />
                                Complete
                              </Button>
                              <Button
                                size="sm"
                                onClick={() => handleConvertToEnrollment(booking.id)}
                                className="flex items-center gap-1 bg-blue-600 hover:bg-blue-700"
                              >
                                <ArrowRight className="w-4 h-4" />
                                Convert
                              </Button>
                            </>
                          )}
                          {booking.status === 'completed' && (
                            <Button
                              size="sm"
                              onClick={() => handleConvertToEnrollment(booking.id)}
                              className="flex items-center gap-1 bg-blue-600 hover:bg-blue-700"
                            >
                              <ArrowRight className="w-4 h-4" />
                              Convert
                            </Button>
                          )}
                          {booking.status === 'converted' && (
                            <span className="text-xs text-gray-500">Already converted</span>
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

export default DemoBookings;
