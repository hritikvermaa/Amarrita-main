import React, { useState } from "react";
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

function App() {
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);

  const scrollToDemo = () => {
    const demoSection = document.getElementById('demo-booking');
    if (demoSection) {
      demoSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleJoinNow = () => {
    setIsPaymentDialogOpen(true);
  };

  return (
    <div className="App">
      <Toaster position="top-center" richColors />
      <Header onBookDemo={scrollToDemo} />
      <Hero onBookDemo={scrollToDemo} onJoinNow={handleJoinNow} />
      <ProgramSection />
      <TrustSection />
      <DemoBooking />
      <Pricing onStartAfterDemo={scrollToDemo} onJoinNow={handleJoinNow} />
      <DirectJoin onJoinNow={handleJoinNow} />
      <Testimonials />
      <FAQ />
      <CTASection onBookDemo={scrollToDemo} />
      <Footer />
      <PaymentDialog isOpen={isPaymentDialogOpen} onClose={() => setIsPaymentDialogOpen(false)} />
    </div>
  );
}

export default App;
