import React, { useEffect, useState } from 'react';
import axios from 'axios';
import AdminDashboard from './AdminDashboard';
import DemoBookings from './DemoBookings';
import Enrollments from './Enrollments';
import Payments from './Payments';
import Login from './Login';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const AdminRouter = () => {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      // Check localStorage first
      const storedUser = localStorage.getItem('admin_user');
      if (storedUser) {
        // Verify with backend
        const response = await axios.get(`${BACKEND_URL}/api/auth/me`, {
          withCredentials: true
        });
        if (response.data.success) {
          setUser(response.data.user);
        } else {
          localStorage.removeItem('admin_user');
          setUser(null);
        }
      }
    } catch (error) {
      localStorage.removeItem('admin_user');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash.includes('/admin/demos')) {
        setCurrentPage('demos');
      } else if (hash.includes('/admin/enrollments')) {
        setCurrentPage('enrollments');
      } else if (hash.includes('/admin/payments')) {
        setCurrentPage('payments');
      } else {
        setCurrentPage('dashboard');
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleLoginSuccess = (userData) => {
    setUser(userData);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Show login if not authenticated
  if (!user) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  if (currentPage === 'demos') {
    return <DemoBookings />;
  }

  if (currentPage === 'enrollments') {
    return <Enrollments />;
  }

  if (currentPage === 'payments') {
    return <Payments />;
  }

  return <AdminDashboard />;
};

export default AdminRouter;
