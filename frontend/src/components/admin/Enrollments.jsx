import React, { useState, useEffect } from 'react';
import { Search, ToggleLeft, ToggleRight } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';
import AdminLayout from './AdminLayout';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const Enrollments = () => {
  const [enrollments, setEnrollments] = useState([]);
  const [filteredEnrollments, setFilteredEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchEnrollments();
  }, []);

  useEffect(() => {
    filterEnrollments();
  }, [searchTerm, statusFilter, enrollments]);

  const fetchEnrollments = async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/enrollments`, {
        withCredentials: true
      });
      if (response.data.success) {
        setEnrollments(response.data.enrollments);
      }
    } catch (error) {
      console.error('Error fetching enrollments:', error);
      toast.error('Failed to fetch enrollments');
      if (error.response?.status === 401) {
        window.location.reload();
      }
    } finally {
      setLoading(false);
    }
  };

  const filterEnrollments = () => {
    let filtered = enrollments;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (enrollment) =>
          enrollment.studentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          enrollment.parentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          enrollment.phone?.includes(searchTerm)
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter((enrollment) => enrollment.status === statusFilter);
    }

    setFilteredEnrollments(filtered);
  };

  const handleToggleStatus = async (enrollmentId, currentStatus) => {
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
    try {
      await axios.patch(
        `${BACKEND_URL}/api/admin/enrollments/${enrollmentId}?status=${newStatus}`,
        {},
        { withCredentials: true }
      );
      toast.success(`Status updated to ${newStatus}`);
      fetchEnrollments();
    } catch (error) {
      console.error('Error updating enrollment:', error);
      toast.error('Failed to update enrollment');
    }
  };

  const getStatusBadge = (status) => {
    return status === 'active' ? (
      <Badge className="bg-green-100 text-green-700 font-semibold">Active</Badge>
    ) : (
      <Badge className="bg-gray-100 text-gray-700 font-semibold">Inactive</Badge>
    );
  };

  const getProgramType = (grade) => {
    if (!grade) return 'N/A';
    if (grade.includes('JEE') || grade.includes('Dropper') || grade.includes('11') || grade.includes('12')) {
      return 'IIT-JEE';
    }
    return 'Foundation';
  };

  if (loading) {
    return (
      <AdminLayout activePage="enrollments">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout activePage="enrollments">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Student Enrollments</h1>
          <p className="text-gray-600 mt-2">Manage active and inactive enrollments</p>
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
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
            <p className="text-sm text-gray-600">Total Enrollments</p>
            <p className="text-2xl font-bold text-gray-900">{enrollments.length}</p>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
            <p className="text-sm text-gray-600">Active Students</p>
            <p className="text-2xl font-bold text-green-600">
              {enrollments.filter((e) => e.status === 'active').length}
            </p>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
            <p className="text-sm text-gray-600">Inactive Students</p>
            <p className="text-2xl font-bold text-gray-600">
              {enrollments.filter((e) => e.status === 'inactive').length}
            </p>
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
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Program Type</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Status</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredEnrollments.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-8 text-center text-gray-500">
                      No enrollments found
                    </td>
                  </tr>
                ) : (
                  filteredEnrollments.map((enrollment) => (
                    <tr key={enrollment.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{enrollment.studentName || 'N/A'}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{enrollment.parentName || 'N/A'}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{enrollment.phone || 'N/A'}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{enrollment.grade || 'N/A'}</td>
                      <td className="px-6 py-4">
                        <Badge className={getProgramType(enrollment.grade) === 'IIT-JEE' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}>
                          {getProgramType(enrollment.grade)}
                        </Badge>
                      </td>
                      <td className="px-6 py-4">{getStatusBadge(enrollment.status)}</td>
                      <td className="px-6 py-4">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleToggleStatus(enrollment.id, enrollment.status)}
                          className="flex items-center gap-1"
                        >
                          {enrollment.status === 'active' ? (
                            <>
                              <ToggleRight className="w-4 h-4" />
                              Deactivate
                            </>
                          ) : (
                            <>
                              <ToggleLeft className="w-4 h-4" />
                              Activate
                            </>
                          )}
                        </Button>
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

export default Enrollments;
