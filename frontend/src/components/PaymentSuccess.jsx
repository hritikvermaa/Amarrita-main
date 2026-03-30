import React from 'react';
import { CheckCircle, ArrowRight, Phone, Mail } from 'lucide-react';
import { Button } from './ui/button';

const PaymentSuccess = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-8 md:p-12 text-center">
        {/* Success Icon */}
        <div className="flex justify-center mb-6">
          <div className="bg-green-100 rounded-full p-6">
            <CheckCircle className="w-20 h-20 text-green-600" />
          </div>
        </div>

        {/* Success Message */}
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
          🎉 Payment Successful!
        </h1>
        <p className="text-xl text-gray-700 mb-2">
          Subscription Activated
        </p>
        <p className="text-lg text-gray-600 mb-8">
          Welcome to <span className="font-bold text-blue-600">Super 10 Program</span> at Amarita Classes!
        </p>

        {/* Subscription Details */}
        <div className="bg-blue-50 rounded-xl p-6 mb-8 text-left">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Your Subscription Details:</h2>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Plan:</span>
              <span className="font-semibold text-gray-900">Super 10 Monthly</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Amount:</span>
              <span className="font-semibold text-gray-900">₹3,000/month</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Status:</span>
              <span className="font-semibold text-green-600">Active ✅</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Billing:</span>
              <span className="font-semibold text-gray-900">Auto-renewal enabled</span>
            </div>
          </div>
        </div>

        {/* Next Steps */}
        <div className="bg-gray-50 rounded-xl p-6 mb-8 text-left">
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <ArrowRight className="w-5 h-5 text-blue-600" />
            What's Next?
          </h2>
          <ol className="space-y-3 text-gray-700">
            <li className="flex items-start">
              <span className="font-bold text-blue-600 mr-2">1.</span>
              <span>Check your email for enrollment confirmation</span>
            </li>
            <li className="flex items-start">
              <span className="font-bold text-blue-600 mr-2">2.</span>
              <span>Our team will contact you within 24 hours</span>
            </li>
            <li className="flex items-start">
              <span className="font-bold text-blue-600 mr-2">3.</span>
              <span>You'll receive class schedule and batch details</span>
            </li>
            <li className="flex items-start">
              <span className="font-bold text-blue-600 mr-2">4.</span>
              <span>Your first class will be scheduled soon</span>
            </li>
          </ol>
        </div>

        {/* Contact Info */}
        <div className="border-t border-gray-200 pt-6 mb-6">
          <p className="text-sm text-gray-600 mb-4">Need help? Contact us:</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a 
              href="tel:+918368118716"
              className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-semibold"
            >
              <Phone className="w-4 h-4" />
              +91 83681 18716
            </a>
            <span className="hidden sm:inline text-gray-300">|</span>
            <a 
              href="mailto:amaritclasses@gmail.com"
              className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-semibold"
            >
              <Mail className="w-4 h-4" />
              amaritclasses@gmail.com
            </a>
          </div>
        </div>

        {/* CTA Button */}
        <Button
          onClick={() => window.location.href = '/'}
          className="w-full sm:w-auto px-8 py-6 text-lg"
        >
          Back to Home
        </Button>

        {/* Payment Confirmation Note */}
        <p className="text-sm text-gray-500 mt-6">
          A payment receipt has been sent to your registered email address.
        </p>
      </div>
    </div>
  );
};

export default PaymentSuccess;
