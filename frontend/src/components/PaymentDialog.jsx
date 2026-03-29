import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { User, Phone, GraduationCap, Loader2 } from 'lucide-react';
import { grades } from '../mock';
import { toast } from 'sonner';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const PaymentDialog = ({ isOpen, onClose }) => {
  const [formData, setFormData] = useState({
    studentName: '',
    parentName: '',
    phone: '',
    grade: ''
  });
  const [isProcessing, setIsProcessing] = useState(false);

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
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
    if (!formData.studentName || !formData.parentName || !formData.phone || !formData.grade) {
      toast.error('Please fill in all fields');
      return;
    }

    setIsProcessing(true);

    try {
      // Load Razorpay script
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        toast.error('Failed to load payment gateway');
        setIsProcessing(false);
        return;
      }

      // Create order
      const orderResponse = await axios.post(`${BACKEND_URL}/api/create-payment-order`, {
        amount: 300000, // ₹3000 in paise
        currency: 'INR'
      });

      const { orderId, amount, currency, razorpayKeyId } = orderResponse.data;

      // Razorpay options
      const options = {
        key: razorpayKeyId,
        amount: amount,
        currency: currency,
        name: 'Amarita Classes',
        description: 'Super 10 Monthly Plan - Autopay Subscription',
        order_id: orderId,
        // Enable multiple payment methods
        method: {
          card: true,
          upi: true,
          netbanking: false,
          wallet: false
        },
        // Recurring payment configuration for subscription
        recurring: '1',
        subscription_card_change: '1',
        handler: async function (response) {
          try {
            // Verify payment
            const verifyResponse = await axios.post(`${BACKEND_URL}/api/verify-payment`, {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              studentName: formData.studentName,
              parentName: formData.parentName,
              phone: formData.phone,
              grade: formData.grade
            });

            if (verifyResponse.data.success) {
              toast.success(verifyResponse.data.message);
              onClose();
              // Reset form
              setFormData({
                studentName: '',
                parentName: '',
                phone: '',
                grade: ''
              });
            }
          } catch (error) {
            console.error('Payment verification error:', error);
            toast.error('Payment verification failed');
          } finally {
            setIsProcessing(false);
          }
        },
        prefill: {
          name: formData.parentName,
          contact: formData.phone
        },
        notes: {
          program: 'Super 10',
          subscription_type: 'monthly',
          grade: formData.grade
        },
        theme: {
          color: '#2563EB',
          backdrop_color: 'rgba(0, 0, 0, 0.5)'
        },
        modal: {
          ondismiss: function() {
            setIsProcessing(false);
          },
          escape: true,
          backdropclose: false,
          confirm_close: true
        }
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.open();

    } catch (error) {
      console.error('Payment error:', error);
      toast.error('Failed to initiate payment');
      setIsProcessing(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-gray-900">Join Super 10 Now</DialogTitle>
          <DialogDescription className="text-base text-gray-600">
            Complete your enrollment - ₹3,000/month autopay<br/>
            <span className="text-sm text-gray-500 mt-1 inline-block">Choose your preferred payment method: UPI or Card</span>
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handlePayment} className="space-y-6 mt-4">
          {/* Student Name */}
          <div className="space-y-2">
            <Label htmlFor="payment-studentName" className="text-gray-900 font-semibold flex items-center gap-2">
              <User className="w-4 h-4 text-blue-600" />
              Student Name *
            </Label>
            <Input
              id="payment-studentName"
              placeholder="Enter student's full name"
              value={formData.studentName}
              onChange={(e) => setFormData({ ...formData, studentName: e.target.value })}
              className="border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-lg h-12"
            />
          </div>

          {/* Parent Name */}
          <div className="space-y-2">
            <Label htmlFor="payment-parentName" className="text-gray-900 font-semibold flex items-center gap-2">
              <User className="w-4 h-4 text-blue-600" />
              Parent Name *
            </Label>
            <Input
              id="payment-parentName"
              placeholder="Enter parent's full name"
              value={formData.parentName}
              onChange={(e) => setFormData({ ...formData, parentName: e.target.value })}
              className="border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-lg h-12"
            />
          </div>

          {/* Phone Number */}
          <div className="space-y-2">
            <Label htmlFor="payment-phone" className="text-gray-900 font-semibold flex items-center gap-2">
              <Phone className="w-4 h-4 text-blue-600" />
              Phone Number *
            </Label>
            <Input
              id="payment-phone"
              type="tel"
              placeholder="Enter 10-digit mobile number"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-lg h-12"
            />
          </div>

          {/* Grade Selection */}
          <div className="space-y-2">
            <Label className="text-gray-900 font-semibold flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-blue-600" />
              Class/Grade *
            </Label>
            <Select value={formData.grade} onValueChange={(value) => setFormData({ ...formData, grade: value })}>
              <SelectTrigger className="border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-lg h-12">
                <SelectValue placeholder="Select class/grade" />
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

          {/* Submit Button */}
          <Button 
            type="submit" 
            disabled={isProcessing}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-6 text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isProcessing ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Processing...
              </>
            ) : (
              'Choose Payment Method'
            )}
          </Button>

          <div className="space-y-2 text-center">
            <p className="text-sm text-gray-600 font-medium">
              Available payment methods:
            </p>
            <div className="flex justify-center gap-4 text-xs text-gray-500">
              <span className="bg-blue-50 px-3 py-1 rounded-full">💳 Credit/Debit Card</span>
              <span className="bg-purple-50 px-3 py-1 rounded-full">📱 UPI Autopay</span>
            </div>
            <p className="text-xs text-gray-500 pt-2">
              Secure payment powered by Razorpay
            </p>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default PaymentDialog;
