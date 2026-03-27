import React from 'react';
import { Button } from './ui/button';
import { ArrowRight, AlertCircle } from 'lucide-react';

const DirectJoin = ({ onJoinNow }) => {
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-blue-600">
      <div className="max-w-4xl mx-auto text-center">
        <div className="bg-white rounded-2xl p-8 sm:p-12 shadow-2xl">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-6">
            <AlertCircle className="w-8 h-8 text-blue-600" />
          </div>
          
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            Already Attended a Demo?
          </h2>
          
          <p className="text-xl text-gray-600 mb-8">
            Don't wait! Join instantly and secure your seat in the next Super 10 batch.
          </p>
          
          <Button 
            size="lg"
            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-6 text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
            onClick={onJoinNow}
          >
            Join Super 10 Now
            <ArrowRight className="ml-2 w-5 h-5" />
          </Button>
          
          <div className="mt-6 inline-flex items-center gap-2 bg-orange-50 text-orange-700 px-4 py-2 rounded-full text-sm font-medium">
            <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></div>
            Limited seats available – Only 10 per batch
          </div>
        </div>
      </div>
    </section>
  );
};

export default DirectJoin;
