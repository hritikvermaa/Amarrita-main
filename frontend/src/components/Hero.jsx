import React from 'react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { ArrowRight, Users } from 'lucide-react';

const Hero = ({ onBookDemo, onJoinNow }) => {
  return (
    <section className="relative bg-gradient-to-b from-blue-50 via-blue-50/50 to-white py-32 px-4 sm:px-6 lg:px-8 overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-100 rounded-full filter blur-3xl opacity-30 -translate-y-1/2 translate-x-1/2"></div>
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-50 rounded-full filter blur-3xl opacity-40 translate-y-1/2 -translate-x-1/2"></div>
      
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 lg:gap-20 items-center">
          {/* Left Content */}
          <div className="text-left space-y-8">
            <Badge className="bg-green-100 text-green-800 hover:bg-green-100 border-green-200 px-5 py-2.5 text-sm font-semibold inline-flex items-center gap-2 shadow-sm">
              <Users className="w-4 h-4" />
              Limited Seats – Only 10 per Batch
            </Badge>
            
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-gray-900 leading-[1.1] tracking-tight">
              Amarita Classes –{' '}
              <span className="text-blue-600 block mt-2">Super 10 Batches</span>{' '}
              <span className="block mt-2">for Better Results</span>
            </h1>
            
            <p className="text-xl sm:text-2xl text-gray-600 leading-relaxed max-w-xl">
              Only 10 students per batch for personalized attention. 
              Experience focused learning with direct teacher interaction and faster doubt solving.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-5 pt-6">
              <Button 
                size="lg" 
                className="bg-blue-600 hover:bg-blue-700 text-white px-10 py-7 text-lg font-semibold rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-105"
                onClick={onBookDemo}
              >
                Book Free Demo
                <ArrowRight className="ml-2 w-6 h-6" />
              </Button>
              
              <Button 
                size="lg" 
                variant="outline"
                className="border-2 border-blue-600 text-blue-600 hover:bg-blue-50 px-10 py-7 text-lg font-semibold rounded-xl transition-all duration-300 hover:border-blue-700"
                onClick={onJoinNow}
              >
                Join Now
              </Button>
            </div>
            
            {/* Trust indicators */}
            <div className="flex flex-wrap gap-8 pt-8 text-base text-gray-700">
              <div className="flex items-center gap-3">
                <div className="w-2.5 h-2.5 bg-green-500 rounded-full shadow-sm"></div>
                <span className="font-medium">500+ Happy Students</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-2.5 h-2.5 bg-green-500 rounded-full shadow-sm"></div>
                <span className="font-medium">95% Results Improvement</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-2.5 h-2.5 bg-green-500 rounded-full shadow-sm"></div>
                <span className="font-medium">Expert Teachers</span>
              </div>
            </div>
          </div>
          
          {/* Right Image */}
          <div className="relative lg:pl-8">
            <div className="relative rounded-3xl overflow-hidden shadow-2xl ring-1 ring-gray-200">
              <img 
                src="https://images.pexels.com/photos/5676734/pexels-photo-5676734.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
                alt="Students learning in small group"
                className="w-full h-auto object-cover"
              />
              {/* Overlay badge */}
              <div className="absolute bottom-8 left-8 bg-white rounded-2xl px-8 py-5 shadow-2xl ring-1 ring-gray-100">
                <div className="flex items-center gap-4">
                  <div className="bg-blue-100 p-4 rounded-xl">
                    <Users className="w-7 h-7 text-blue-600" />
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-gray-900">10</div>
                    <div className="text-sm text-gray-600 font-medium">Students/Batch</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
