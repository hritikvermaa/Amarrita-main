import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { User, Phone, GraduationCap, Mail, Loader2, CreditCard, AlertCircle } from 'lucide-react';
import { grades } from '../mock';
import { toast } from 'sonner';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const PaymentDialog = ({ isOpen, onClose }) => {
  const [formData, setFormData] = useState({
    studentName: '',
    parentName: '',
    email: '',
    phone: '',
    grade: ''
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [isRazorpayLoading, setIsRazorpayLoading] = useState(false);

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      // Check if already loaded
      if (window.Razorpay) {
        resolve(true);
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayment = async (e) => {
    e.preventDefault();

    // Validation
    if (!formData.studentName || !formData.parentName || !formData.email || !formData.phone || !formData.grade) {
      toast.error('Please fill in all fields');
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast.error('Please enter a valid email address');
      return;
    }

    // Validate phone number (10 digits)
    const phoneRegex = /^[6-9]\d{9}$/;
    if (!phoneRegex.test(formData.phone)) {
      toast.error('Please enter a valid 10-digit mobile number');
      return;
    }

    setIsProcessing(true);

    try {
      // Load Razorpay script
      toast.loading('Loading payment gateway...', { id: 'razorpay-load' });
      const scriptLoaded = await loadRazorpayScript();
      
      if (!scriptLoaded) {
        toast.error('Failed to load payment gateway. Please refresh and try again.', { id: 'razorpay-load' });
        setIsProcessing(false);
        return;
      }

      toast.success('Payment gateway loaded', { id: 'razorpay-load' });

      // Create subscription
      toast.loading('Creating subscription...', { id: 'subscription' });
      
      const subscriptionResponse = await axios.post(`${BACKEND_URL}/api/create-subscription`, {
        name: formData.studentName,
        email: formData.email,
        contact: formData.phone,
        studentName: formData.studentName,
        parentName: formData.parentName,
        grade: formData.grade
      });

      toast.success('Subscription created', { id: 'subscription' });

      const { subscriptionId, amount, currency, razorpayKeyId, prefill } = subscriptionResponse.data;

      setIsRazorpayLoading(true);

      // CRITICAL: Close our Dialog to prevent its overlay from blocking Razorpay
      onClose();

      // Wait for Dialog to fully close before opening Razorpay (React state updates are async)
      setTimeout(() => {
        // Disable background scrolling (but keep pointer events enabled for Razorpay modal)
        document.body.style.overflow = 'hidden';

        // Razorpay Subscription options with FIXES
        const options = {
        key: razorpayKeyId,
        subscription_id: subscriptionId,
        name: 'Amarita Classes',
        description: 'Super 10 Monthly Plan - ₹3,000/month',
        image: '/logo.svg',
        
        // CRITICAL: Prefill details (prevents checkout from getting stuck)
        prefill: {
          name: prefill.name,
          email: prefill.email,
          contact: prefill.contact
        },
        
        // Enable redirect flow (better UX)
        redirect: true,
        callback_url: `${window.location.origin}/payment-success`,
        
        // Theme
        theme: {
          color: '#2563EB',
          backdrop_color: 'rgba(0, 0, 0, 0.7)'  // Darker backdrop
        },
        
        // Notes
        notes: {
          studentName: formData.studentName,
          parentName: formData.parentName,
          grade: formData.grade
        },
        
        // Modal settings - CRITICAL FIX
        modal: {
          backdropclose: false,  // Prevent accidental closes
          escape: false,  // Prevent escape key from closing
          handleback: false,  // Prevent back button from closing
          confirm_close: true,  // Ask for confirmation before closing
          ondismiss: function() {
            // Re-enable background scrolling
            document.body.style.overflow = '';
            
            // Remove the style fix
            const styleTag = document.getElementById('razorpay-overlay-fix');
            if (styleTag) styleTag.remove();
            
            setIsProcessing(false);
            setIsRazorpayLoading(false);
            toast.error('Payment cancelled. Please try again.');
          },
          animation: true
        },
        
        // Success handler (for non-redirect flow fallback)
        handler: function (response) {
          // This won't be called if redirect:true, but keep for fallback
          document.body.style.overflow = '';
          
          // Remove the style fix
          const styleTag = document.getElementById('razorpay-overlay-fix');
          if (styleTag) styleTag.remove();
          
          toast.success('🎉 Payment successful!');
          window.location.href = '/payment-success';
        }
      };

      // Open Razorpay checkout with HIGHEST Z-INDEX
      const rzp = new window.Razorpay(options);
      
      // Error handler
      rzp.on('payment.failed', function (response) {
        document.body.style.overflow = '';
        
        // Remove the style fix
        const styleTag = document.getElementById('razorpay-overlay-fix');
        if (styleTag) styleTag.remove();
        
        toast.error('Payment failed. Please try again.');
        console.error('Payment failed:', response.error);
        setIsProcessing(false);
        setIsRazorpayLoading(false);
      });

      // CRITICAL: Add CSS to ensure Razorpay is on top and fully interactive
      // Also hide any lingering Dialog overlays
      const style = document.createElement('style');
      style.id = 'razorpay-overlay-fix';
      style.innerHTML = `
        .razorpay-container {
          z-index: 2147483647 !important;
          pointer-events: all !important;
        }
        iframe[name^="razorpay"] {
          z-index: 2147483647 !important;
          pointer-events: all !important;
        }
        .razorpay-backdrop {
          z-index: 2147483646 !important;
          pointer-events: all !important;
        }
        /* Hide our Dialog overlay when Razorpay is active */
        div[data-radix-dialog-overlay] {
          display: none !important;
        }
      `;
      document.head.appendChild(style);

      // Open checkout
      rzp.open();
      }, 300); // 300ms delay to ensure Dialog is fully removed from DOM

    } catch (error) {
      console.error('Payment error:', error);
      toast.error(error.response?.data?.detail || 'Failed to initiate payment');
      setIsProcessing(false);
      setIsRazorpayLoading(false);
      
      // Re-enable background scrolling
      document.body.style.overflow = '';
      
      // Remove the style fix if it exists
      const styleTag = document.getElementById('razorpay-overlay-fix');
      if (styleTag) styleTag.remove();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <CreditCard className="w-6 h-6 text-blue-600" />
            Join Super 10 Now
          </DialogTitle>
          <DialogDescription className="text-base text-gray-600">
            Complete your enrollment - ₹3,000/month subscription<br/>
            <span className="text-sm text-gray-500 mt-1 inline-block">Monthly auto-pay with UPI or Card</span>
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handlePayment} className="space-y-5 mt-4">
          {/* Student Name */}
          <div>
            <Label htmlFor="studentName" className="text-sm font-medium">
              Student Name <span className="text-red-500">*</span>
            </Label>
            <div className="relative mt-1.5">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                id="studentName"
                type="text"
                placeholder="Enter student's full name"
                className="pl-10"
                value={formData.studentName}
                onChange={(e) => setFormData({ ...formData, studentName: e.target.value })}
                disabled={isProcessing}
                required
              />
            </div>
          </div>

          {/* Parent Name */}
          <div>
            <Label htmlFor="parentName" className="text-sm font-medium">
              Parent/Guardian Name <span className="text-red-500">*</span>
            </Label>
            <div className="relative mt-1.5">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                id="parentName"
                type="text"
                placeholder="Enter parent's full name"
                className="pl-10"
                value={formData.parentName}
                onChange={(e) => setFormData({ ...formData, parentName: e.target.value })}
                disabled={isProcessing}
                required
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <Label htmlFor="email" className="text-sm font-medium">
              Email Address <span className="text-red-500">*</span>
            </Label>
            <div className="relative mt-1.5">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                id="email"
                type="email"
                placeholder="example@email.com"
                className="pl-10"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                disabled={isProcessing}
                required
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">Required for subscription notifications</p>
          </div>

          {/* Phone */}
          <div>
            <Label htmlFor="phone" className="text-sm font-medium">
              Mobile Number <span className="text-red-500">*</span>
            </Label>
            <div className="relative mt-1.5">
              <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                id="phone"
                type="tel"
                placeholder="10-digit mobile number"
                className="pl-10"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                maxLength={10}
                disabled={isProcessing}
                required
              />
            </div>
          </div>

          {/* Grade */}
          <div>
            <Label htmlFor="grade" className="text-sm font-medium">
              Class/Grade <span className="text-red-500">*</span>
            </Label>
            <Select
              value={formData.grade}
              onValueChange={(value) => setFormData({ ...formData, grade: value })}
              disabled={isProcessing}
              required
            >
              <SelectTrigger className="mt-1.5">
                <SelectValue placeholder="Select class" />
              </SelectTrigger>
              <SelectContent>
                {grades.map((grade) => (
                  <SelectItem key={grade} value={grade}>
                    {grade}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* UPI Instructions */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-900">
                <p className="font-semibold mb-1">Payment Instructions:</p>
                <p>After clicking "Pay Now", complete payment or approve mandate in your UPI app or use Card/NetBanking.</p>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            className="w-full h-12 text-base font-semibold"
            disabled={isProcessing}
          >
            {isProcessing ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                {isRazorpayLoading ? 'Opening Payment Gateway...' : 'Processing...'}
              </>
            ) : (
              <>
                <CreditCard className="mr-2 h-5 w-5" />
                Pay ₹3,000/month
              </>
            )}
          </Button>

          {/* Security Badge */}
          <div className="flex items-center justify-center gap-2 text-sm text-gray-500 pt-2">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            Secure payment powered by Razorpay
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default PaymentDialog;
