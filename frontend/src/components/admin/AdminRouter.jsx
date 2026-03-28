import React, { useEffect, useState } from 'react';
import AdminDashboard from './AdminDashboard';
import DemoBookings from './DemoBookings';
import Enrollments from './Enrollments';

const AdminRouter = () => {
  const [currentPage, setCurrentPage] = useState('dashboard');

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash.includes('/admin/demos')) {
        setCurrentPage('demos');
      } else if (hash.includes('/admin/enrollments')) {
        setCurrentPage('enrollments');
      } else {
        setCurrentPage('dashboard');
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  if (currentPage === 'demos') {
    return <DemoBookings />;
  }

  if (currentPage === 'enrollments') {
    return <Enrollments />;
  }

  return <AdminDashboard />;
};

export default AdminRouter;
