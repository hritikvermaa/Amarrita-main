import React, { useState, useEffect } from "react";
import "@/App.css";
import { Toaster } from '@/components/ui/sonner';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import ProgramSection from '@/components/ProgramSection';
import TrustSection from '@/components/TrustSection';
import DemoBooking from '@/components/DemoBooking';
import Pricing from '@/components/Pricing';
import DirectJoin from '@/components/DirectJoin';
import Testimonials from '@/components/Testimonials';
import FAQ from '@/components/FAQ';
import CTASection from '@/components/CTASection';
import Footer from '@/components/Footer';
import PaymentDialog from '@/components/PaymentDialog';
import AdminRouter from '@/components/admin/AdminRouter';

function App() {
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);
  const [isAdminRoute, setIsAdminRoute] = useState(false);

  // Listen for payment dialog open events
  useEffect(() => {
    const handleOpenPaymentDialog = () => {
      setIsPaymentDialogOpen(true);
    };

    window.addEventListener('openPaymentDialog', handleOpenPaymentDialog);
    return () => {
      window.removeEventListener('openPaymentDialog', handleOpenPaymentDialog);
    };
  }, []);

  // Check for admin route
  useEffect(() => {
    const checkRoute = () => {
      setIsAdminRoute(window.location.hash.includes('/admin'));
    };

    checkRoute();
    window.addEventListener('hashchange', checkRoute);
    return () => window.removeEventListener('hashchange', checkRoute);
  }, []);

  // Render admin panel if on admin route
  if (isAdminRoute) {
    return (
      <div className="App">
        <Toaster position="top-center" richColors />
        <AdminRouter />
      </div>
    );
  }

  // Render main landing page
  return (
    <div className="App">
      <Toaster position="top-center" richColors />
      <Header />
      <Hero />
      <ProgramSection />
      <TrustSection />
      <DemoBooking />
      <Pricing />
      <DirectJoin />
      <Testimonials />
      <FAQ />
      <CTASection />
      <Footer />
      <PaymentDialog isOpen={isPaymentDialogOpen} onClose={() => setIsPaymentDialogOpen(false)} />
    </div>
  );
}

export default App;
