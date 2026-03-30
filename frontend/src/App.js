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
import PaymentSuccess from '@/components/PaymentSuccess';
import AdminRouter from '@/components/admin/AdminRouter';

function App() {
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);
  const [isAdminRoute, setIsAdminRoute] = useState(false);
  const [isPaymentSuccessRoute, setIsPaymentSuccessRoute] = useState(false);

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

  // Check for admin route or payment success route
  useEffect(() => {
    const checkRoute = () => {
      const hash = window.location.hash;
      const pathname = window.location.pathname;
      
      setIsAdminRoute(hash.includes('/admin'));
      setIsPaymentSuccessRoute(pathname.includes('/payment-success'));
    };

    checkRoute();
    window.addEventListener('hashchange', checkRoute);
    window.addEventListener('popstate', checkRoute);
    return () => {
      window.removeEventListener('hashchange', checkRoute);
      window.removeEventListener('popstate', checkRoute);
    };
  }, []);

  // Render payment success page
  if (isPaymentSuccessRoute) {
    return (
      <>
        <PaymentSuccess />
        <Toaster position="top-right" />
      </>
    );
  }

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
