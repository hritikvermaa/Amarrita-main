import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Check, Sparkles } from 'lucide-react';
import { pricingFeatures } from '../mock';

const Pricing = ({ onStartAfterDemo, onJoinNow }) => {
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            Simple, Transparent <span className="text-blue-600">Pricing</span>
          </h2>
          <p className="text-xl text-gray-600">
            Quality education at an affordable price
          </p>
        </div>

        <div className="max-w-2xl mx-auto">
          <Card className="border-2 border-blue-200 shadow-2xl rounded-2xl overflow-hidden relative">
            {/* Premium badge */}
            <div className="absolute top-6 right-6">
              <div className="bg-green-500 text-white px-4 py-2 rounded-full text-sm font-semibold flex items-center gap-1">
                <Sparkles className="w-4 h-4" />
                Most Popular
              </div>
            </div>

            <CardHeader className="bg-blue-600 text-white p-8">
              <CardTitle className="text-3xl font-bold mb-2">
                Super 10 Monthly Plan
              </CardTitle>
              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-bold">₹2,000</span>
                <span className="text-xl text-blue-100">/month</span>
              </div>
              <p className="text-blue-100 mt-2">
                Auto-debited monthly • Cancel anytime
              </p>
            </CardHeader>

            <CardContent className="p-8">
              <div className="space-y-4 mb-8">
                {pricingFeatures.map((feature, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <div className="bg-green-100 rounded-full p-1 mt-0.5">
                      <Check className="w-4 h-4 text-green-600" />
                    </div>
                    <span className="text-gray-700 leading-relaxed">{feature}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-4">
                <Button 
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white py-6 text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                  onClick={onJoinNow}
                >
                  Join Super 10 Now
                </Button>
                
                <Button 
                  variant="outline"
                  className="w-full border-2 border-blue-600 text-blue-600 hover:bg-blue-50 py-6 text-lg font-semibold rounded-xl transition-all duration-300"
                  onClick={onStartAfterDemo}
                >
                  Start After Demo
                </Button>
              </div>

              <div className="mt-6 p-4 bg-gray-50 rounded-xl">
                <p className="text-sm text-gray-600 text-center">
                  <strong>Flexible Payment:</strong> Auto-debited monthly via Razorpay. 
                  Cancel your subscription anytime without any penalty or hassle.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Trust indicators */}
          <div className="mt-8 flex flex-wrap justify-center gap-6 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <Check className="w-5 h-5 text-green-600" />
              <span>Secure Payment</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-5 h-5 text-green-600" />
              <span>Money Back Guarantee</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-5 h-5 text-green-600" />
              <span>Cancel Anytime</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Pricing;
