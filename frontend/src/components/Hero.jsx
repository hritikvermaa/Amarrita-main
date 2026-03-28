import React from 'react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { ArrowRight, Users } from 'lucide-react';

const Hero = ({ onBookDemo, onJoinNow }) => {
  return (
    <section className="relative bg-gradient-to-b from-blue-50 via-white to-gray-50 py-40 px-4 sm:px-6 lg:px-8 overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-100 rounded-full filter blur-3xl opacity-30 -translate-y-1/2 translate-x-1/2"></div>
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-50 rounded-full filter blur-3xl opacity-40 translate-y-1/2 -translate-x-1/2"></div>
      
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid lg:grid-cols-2 gap-20 lg:gap-24 items-center">
          {/* Left Content */}
          <div className="text-left space-y-10">
            <Badge className="bg-gradient-to-r from-green-500 to-emerald-500 text-white hover:from-green-600 hover:to-emerald-600 border-0 px-6 py-3 text-base font-bold inline-flex items-center gap-2 shadow-lg">
              <Users className="w-5 h-5" />
              Limited Seats – Only 10 per Batch
            </Badge>
            
            <h1 className="text-6xl sm:text-7xl lg:text-8xl font-extrabold text-gray-900 leading-[1.05] tracking-tight">
              Amarita Classes –{' '}
              <span className="bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent block mt-3">Super 10 Batches</span>{' '}
              <span className="block mt-3">for Better Results</span>
            </h1>
            
            <p className="text-2xl sm:text-3xl text-gray-600 leading-relaxed max-w-xl font-medium">
              Only 10 students per batch for personalized attention. 
              Experience focused learning with direct teacher interaction and faster doubt solving.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-6 pt-8">
              <Button 
                size="lg" 
                className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-14 py-8 text-xl font-bold rounded-2xl shadow-2xl hover:shadow-3xl transition-all duration-300 hover:scale-105"
                onClick={onBookDemo}
              >
                Book Free Demo
                <ArrowRight className="ml-3 w-7 h-7" />
              </Button>
              
              <Button 
                size="lg" 
                variant="outline"
                className="border-3 border-blue-600 text-blue-600 hover:bg-blue-50 px-14 py-8 text-xl font-bold rounded-2xl transition-all duration-300 hover:border-blue-700"
                onClick={onJoinNow}
              >
                Join Now
              </Button>
            </div>
            
            {/* Trust indicators */}
            <div className="flex flex-wrap gap-10 pt-10 text-lg text-gray-700">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-green-600 rounded-2xl shadow-lg flex items-center justify-center">
                  <div className="w-3 h-3 bg-white rounded-full"></div>
                </div>
                <span className="font-bold">500+ Happy Students</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl shadow-lg flex items-center justify-center">
                  <div className="w-3 h-3 bg-white rounded-full"></div>
                </div>
                <span className="font-bold">95% Results Improvement</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-purple-600 rounded-2xl shadow-lg flex items-center justify-center">
                  <div className="w-3 h-3 bg-white rounded-full"></div>
                </div>
                <span className="font-bold">Expert Teachers</span>
              </div>
            </div>
          </div>
          
          {/* Right Image */}
          <div className="relative lg:pl-8">
            <div className="relative rounded-[2rem] overflow-hidden shadow-2xl ring-1 ring-gray-200 transform hover:scale-105 transition-transform duration-500">
              <img 
                src="https://images.pexels.com/photos/5676734/pexels-photo-5676734.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
                alt="Students learning in small group"
                className="w-full h-auto object-cover"
              />
              {/* Overlay badge */}
              <div className="absolute bottom-10 left-10 bg-white/95 backdrop-blur-md rounded-3xl px-10 py-6 shadow-2xl ring-1 ring-gray-100">
                <div className="flex items-center gap-6">
                  <div className="bg-gradient-to-br from-blue-500 to-blue-700 p-5 rounded-2xl shadow-lg">
                    <Users className="w-9 h-9 text-white" />
                  </div>
                  <div>
                    <div className="text-4xl font-extrabold text-gray-900">10</div>
                    <div className="text-base text-gray-600 font-semibold">Students/Batch</div>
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
