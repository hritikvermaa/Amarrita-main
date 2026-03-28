import React from 'react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { ArrowRight, Users } from 'lucide-react';

const Hero = ({ onBookDemo, onJoinNow }) => {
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
    <section id="home" className="relative bg-gradient-to-b from-blue-50 to-white py-24 px-4 sm:px-6 lg:px-8 overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-blue-100 rounded-full filter blur-3xl opacity-30 -translate-y-1/2 translate-x-1/2"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-50 rounded-full filter blur-3xl opacity-40 translate-y-1/2 -translate-x-1/2"></div>
      
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left Content */}
          <div className="text-left space-y-8">
            <Badge className="bg-green-500 text-white hover:bg-green-600 border-0 px-5 py-2.5 text-sm font-bold inline-flex items-center gap-2 shadow-lg">
              <Users className="w-4 h-4" />
              Limited Seats – Only 10 per Batch
            </Badge>
            
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold text-gray-900 leading-tight tracking-tight">
              Amarita Classes –{' '}
              <span className="text-blue-600 block mt-2">Super 10 Batches</span>{' '}
              <span className="block mt-2">for Better Results</span>
            </h1>
            
            <p className="text-xl sm:text-2xl text-gray-600 leading-relaxed max-w-xl">
              Only 10 students per batch for personalized attention and higher academic performance.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-5 pt-4">
              <Button 
                size="lg" 
                className="bg-blue-600 hover:bg-blue-700 text-white px-10 py-6 text-lg font-bold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                onClick={() => scrollToSection('demo')}
              >
                Book Free Demo
                <ArrowRight className="ml-2 w-6 h-6" />
              </Button>
              
              <Button 
                size="lg" 
                variant="outline"
                className="border-2 border-blue-600 text-blue-600 hover:bg-blue-50 px-10 py-6 text-lg font-bold rounded-xl transition-all duration-300"
                onClick={() => scrollToSection('pricing')}
              >
                Join Now
              </Button>
            </div>
            
            {/* Trust indicators */}
            <div className="flex flex-wrap gap-8 pt-6 text-base text-gray-700">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-500 rounded-xl shadow-md flex items-center justify-center">
                  <div className="w-2.5 h-2.5 bg-white rounded-full"></div>
                </div>
                <span className="font-bold">500+ Happy Students</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-500 rounded-xl shadow-md flex items-center justify-center">
                  <div className="w-2.5 h-2.5 bg-white rounded-full"></div>
                </div>
                <span className="font-bold">95% Results Improvement</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-500 rounded-xl shadow-md flex items-center justify-center">
                  <div className="w-2.5 h-2.5 bg-white rounded-full"></div>
                </div>
                <span className="font-bold">Expert Teachers</span>
              </div>
            </div>
          </div>
          
          {/* Right Image */}
          <div className="relative">
            <div className="relative rounded-3xl overflow-hidden shadow-2xl">
              <img 
                src="https://images.pexels.com/photos/5676734/pexels-photo-5676734.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
                alt="Students learning in small group"
                className="w-full h-auto object-cover"
              />
              {/* Overlay badge */}
              <div className="absolute bottom-8 left-8 bg-white rounded-2xl px-8 py-5 shadow-2xl">
                <div className="flex items-center gap-4">
                  <div className="bg-blue-500 p-4 rounded-xl">
                    <Users className="w-7 h-7 text-white" />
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
