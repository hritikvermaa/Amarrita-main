import React from 'react';
import { Button } from './ui/button';
import { ArrowRight, AlertCircle } from 'lucide-react';

const DirectJoin = () => {
  return (
    <section className="py-28 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-blue-600 to-blue-700">
      <div className="max-w-5xl mx-auto">
        <div className="bg-white rounded-3xl p-12 sm:p-16 shadow-2xl text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-100 rounded-2xl mb-8">
            <AlertCircle className="w-10 h-10 text-blue-600" />
          </div>
          
          <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-6 tracking-tight">
            Already Attended a Demo?
          </h2>
          
          <p className="text-xl sm:text-2xl text-gray-600 mb-10 max-w-2xl mx-auto leading-relaxed">
            Don't wait! Join instantly and secure your seat in the next Super 10 batch.
          </p>
          
          <Button 
            size="lg"
            className="bg-blue-600 hover:bg-blue-700 text-white px-12 py-7 text-lg font-semibold rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-105 mb-8"
            onClick={() => {
              const paymentEvent = new CustomEvent('openPaymentDialog');
              window.dispatchEvent(paymentEvent);
            }}
          >
            Join Super 10 Now
            <ArrowRight className="ml-2 w-6 h-6" />
          </Button>
          
          <div className="inline-flex items-center gap-3 bg-orange-50 text-orange-700 px-6 py-3 rounded-full text-base font-semibold shadow-sm">
            <div className="w-2.5 h-2.5 bg-orange-500 rounded-full animate-pulse"></div>
            Limited seats available – Only 10 per batch
          </div>
        </div>
      </div>
    </section>
  );
};

export default DirectJoin;
