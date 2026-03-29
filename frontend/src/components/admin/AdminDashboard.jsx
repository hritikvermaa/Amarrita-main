import React, { useState, useEffect } from 'react';
import { Users, UserCheck, Clock, TrendingUp } from 'lucide-react';
import axios from 'axios';
import AdminLayout from './AdminLayout';
import StatCard from './StatCard';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalDemos: 0,
    pendingDemos: 0,
    completedDemos: 0,
    totalEnrollments: 0,
    activeStudents: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/admin/stats`, {
        // withCredentials: true (disabled due to CORS)
      });
      if (response.data.success) {
        setStats(response.data.stats);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
      if (error.response?.status === 401) {
        window.location.reload();
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout activePage="dashboard">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout activePage="dashboard">
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard Overview</h1>
          <p className="text-gray-600 mt-2">Welcome to Amarita Classes Admin Panel</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total Demo Bookings"
            value={stats.totalDemos}
            icon={Users}
            color="blue"
            subtitle="All time"
          />
          <StatCard
            title="Pending Demos"
            value={stats.pendingDemos}
            icon={Clock}
            color="orange"
            subtitle="Awaiting completion"
          />
          <StatCard
            title="Active Students"
            value={stats.activeStudents}
            icon={UserCheck}
            color="green"
            subtitle="Currently enrolled"
          />
          <StatCard
            title="Total Enrollments"
            value={stats.totalEnrollments}
            icon={TrendingUp}
            color="purple"
            subtitle="All time"
          />
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl p-8 shadow-md border border-gray-200">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <button
                onClick={() => window.location.hash = '/admin/demos'}
                className="w-full bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold py-3 px-4 rounded-lg transition-colors text-left"
              >
                → View Demo Bookings
              </button>
              <button
                onClick={() => window.location.hash = '/admin/enrollments'}
                className="w-full bg-green-50 hover:bg-green-100 text-green-700 font-semibold py-3 px-4 rounded-lg transition-colors text-left"
              >
                → Manage Enrollments
              </button>
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl p-8 shadow-md text-white">
            <h3 className="text-xl font-bold mb-2">Super 10 Program</h3>
            <p className="text-blue-100 mb-4">
              Maximum 10 students per batch for personalized attention
            </p>
            <div className="space-y-2 text-sm">
              <p>✓ Convert demo bookings to enrollments</p>
              <p>✓ Track active students</p>
              <p>✓ Manage batch assignments</p>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
