import React from 'react';
import { Button } from './ui/button';
import { ArrowRight, Sparkles, Users } from 'lucide-react';

const CTASection = () => {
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
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-blue-600 to-purple-700 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-white opacity-5 rounded-full filter blur-3xl"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-400 opacity-10 rounded-full filter blur-3xl"></div>
      
      <div className="max-w-5xl mx-auto relative z-10">
        <div className="text-center text-white">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-6 py-3 rounded-full mb-8">
            <Sparkles className="w-5 h-5 text-yellow-300" />
            <span className="font-semibold">Transform Your Child's Future</span>
          </div>

          {/* Main Heading */}
          <h2 className="text-4xl sm:text-5xl font-bold mb-8 leading-tight">
            Secure Your Child's Future with 
            <span className="block mt-2 text-yellow-300">the Right Guidance</span>
          </h2>

          {/* Subtext */}
          <p className="text-xl text-blue-100 mb-12 max-w-3xl mx-auto leading-relaxed">
            Don't let your child get lost in large classrooms. 
            With only 10 students per batch, every student gets the attention they deserve.
          </p>

          {/* Stats */}
          <div className="grid sm:grid-cols-3 gap-8 mb-12 max-w-3xl mx-auto">
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
              <div className="text-4xl font-bold text-yellow-300 mb-2">500+</div>
              <div className="text-blue-100">Happy Students</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
              <div className="text-4xl font-bold text-yellow-300 mb-2">95%</div>
              <div className="text-blue-100">Results Improvement</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
              <div className="text-4xl font-bold text-yellow-300 mb-2">10</div>
              <div className="text-blue-100">Students Per Batch</div>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-5 justify-center items-center">
            <Button 
              size="lg"
              onClick={() => scrollToSection('demo')}
              className="bg-white text-blue-600 hover:bg-gray-100 px-12 py-7 text-xl font-bold rounded-xl shadow-2xl hover:shadow-3xl transition-all duration-300 hover:scale-105"
            >
              Book Free Demo Now
              <ArrowRight className="ml-3 w-6 h-6" />
            </Button>

            <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm px-6 py-4 rounded-xl border border-white/20">
              <Users className="w-6 h-6 text-yellow-300" />
              <div className="text-left">
                <div className="text-sm text-blue-100">Limited Seats</div>
                <div className="font-bold">Only 10 Per Batch</div>
              </div>
            </div>
          </div>

          {/* Bottom note */}
          <p className="mt-8 text-blue-200 text-sm">
            No payment required for demo • Free trial class • Experience our teaching
          </p>
        </div>
      </div>
    </section>
  );
};

export default CTASection;
