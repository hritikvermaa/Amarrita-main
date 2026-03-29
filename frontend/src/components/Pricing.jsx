import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Check, Sparkles } from 'lucide-react';
import { pricingFeatures } from '../mock';

const Pricing = () => {
  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      const navbarHeight = 80;
      const elementPosition = element.offsetTop - navbarHeight;
      window.scrollTo({
        top: elementPosition,
        behavior: 'smooth'
      });
    }
  };

  return (
    <section id="pricing" className="py-28 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-6 tracking-tight">
            Simple, Transparent <span className="text-blue-600">Pricing</span>
          </h2>
          <p className="text-xl sm:text-2xl text-gray-600 leading-relaxed">
            Quality education at an affordable price
          </p>
        </div>

        <div className="max-w-3xl mx-auto">
          <Card className="border-2 border-blue-200 shadow-2xl rounded-3xl overflow-hidden relative ring-1 ring-blue-100">
            {/* Premium badge */}
            <div className="absolute top-8 right-8 z-10">
              <div className="bg-green-500 text-white px-5 py-2.5 rounded-full text-sm font-bold flex items-center gap-2 shadow-lg">
                <Sparkles className="w-4 h-4" />
                Most Popular
              </div>
            </div>

            <CardHeader className="bg-gradient-to-br from-blue-600 to-blue-700 text-white p-12">
              <CardTitle className="text-4xl font-bold mb-3">
                Super 10 Monthly Plan
              </CardTitle>
              <div className="flex items-baseline gap-3 mb-3">
                <span className="text-6xl font-bold">₹3,000</span>
                <span className="text-2xl text-blue-100">/month</span>
              </div>
              <p className="text-blue-100 text-lg">
                Auto-debited monthly • Cancel anytime
              </p>
            </CardHeader>

            <CardContent className="p-12">
              <div className="space-y-5 mb-10">
                {pricingFeatures.map((feature, index) => (
                  <div key={index} className="flex items-start gap-4">
                    <div className="bg-green-100 rounded-full p-1.5 mt-0.5 flex-shrink-0">
                      <Check className="w-5 h-5 text-green-600" />
                    </div>
                    <span className="text-gray-700 leading-relaxed text-lg">{feature}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-5">
                <Button 
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white py-7 text-lg font-semibold rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-[1.02]"
                  onClick={() => {
                    const paymentEvent = new CustomEvent('openPaymentDialog');
                    window.dispatchEvent(paymentEvent);
                  }}
                >
                  Join Super 10 Now
                </Button>
                
                <Button 
                  variant="outline"
                  className="w-full border-2 border-blue-600 text-blue-600 hover:bg-blue-50 py-7 text-lg font-semibold rounded-xl transition-all duration-300"
                  onClick={() => scrollToSection('demo')}
                >
                  Start After Demo
                </Button>
              </div>

              <div className="mt-8 p-6 bg-gray-50 rounded-2xl">
                <p className="text-base text-gray-600 text-center leading-relaxed">
                  <strong className="text-gray-900">Flexible Payment:</strong> Auto-debited monthly via Razorpay. 
                  Cancel your subscription anytime without any penalty or hassle.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Trust indicators */}
          <div className="mt-10 flex flex-wrap justify-center gap-8 text-base text-gray-700">
            <div className="flex items-center gap-3">
              <Check className="w-6 h-6 text-green-600" />
              <span className="font-medium">Secure Payment</span>
            </div>
            <div className="flex items-center gap-3">
              <Check className="w-6 h-6 text-green-600" />
              <span className="font-medium">Money Back Guarantee</span>
            </div>
            <div className="flex items-center gap-3">
              <Check className="w-6 h-6 text-green-600" />
              <span className="font-medium">Cancel Anytime</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Pricing;
