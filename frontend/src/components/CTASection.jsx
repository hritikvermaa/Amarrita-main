import React from 'react';
import { Button } from './ui/button';
import { ArrowRight, Sparkles, Users } from 'lucide-react';

const CTASection = ({ onBookDemo }) => {
  return (
    <section className="py-36 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-white opacity-5 rounded-full filter blur-3xl"></div>
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-400 opacity-10 rounded-full filter blur-3xl"></div>
      
      <div className="max-w-6xl mx-auto relative z-10">
        <div className="text-center text-white">
          {/* Badge */}
          <div className="inline-flex items-center gap-3 bg-white/20 backdrop-blur-sm px-8 py-4 rounded-full mb-10">
            <Sparkles className="w-6 h-6 text-yellow-300" />
            <span className="font-bold text-lg">Transform Your Child's Future</span>
          </div>

          {/* Main Heading */}
          <h2 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold mb-10 leading-tight">
            Secure Your Child's Future with 
            <span className="block mt-4 text-yellow-300">the Right Guidance</span>
          </h2>

          {/* Subtext */}
          <p className="text-2xl sm:text-3xl text-blue-100 mb-16 max-w-4xl mx-auto leading-relaxed font-medium">
            Don't let your child get lost in large classrooms. 
            With only 10 students per batch, every student gets the attention they deserve.
          </p>

          {/* Stats */}
          <div className="grid sm:grid-cols-3 gap-10 mb-16 max-w-4xl mx-auto">
            <div className="bg-white/10 backdrop-blur-sm rounded-3xl p-10 border-2 border-white/20">
              <div className="text-6xl font-extrabold text-yellow-300 mb-3">500+</div>
              <div className="text-blue-100 text-xl font-semibold">Happy Students</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-3xl p-10 border-2 border-white/20">
              <div className="text-6xl font-extrabold text-yellow-300 mb-3">95%</div>
              <div className="text-blue-100 text-xl font-semibold">Results Improvement</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-3xl p-10 border-2 border-white/20">
              <div className="text-6xl font-extrabold text-yellow-300 mb-3">10</div>
              <div className="text-blue-100 text-xl font-semibold">Students Per Batch</div>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-12">
            <Button 
              size="lg"
              onClick={onBookDemo}
              className="bg-white text-blue-600 hover:bg-gray-100 px-14 py-8 text-2xl font-extrabold rounded-2xl shadow-2xl hover:shadow-3xl transition-all duration-300 hover:scale-105"
            >
              Book Free Demo Now
              <ArrowRight className="ml-4 w-7 h-7" />
            </Button>

            <div className="flex items-center gap-4 bg-white/10 backdrop-blur-sm px-8 py-6 rounded-2xl border-2 border-white/20">
              <Users className="w-7 h-7 text-yellow-300" />
              <div className="text-left">
                <div className="text-base text-blue-100">Limited Seats</div>
                <div className="font-bold text-xl">Only 10 Per Batch</div>
              </div>
            </div>
          </div>

          {/* Bottom note */}
          <p className="text-blue-200 text-lg font-medium">
            No payment required for demo • Free trial class • Experience our teaching
          </p>
        </div>
      </div>
    </section>
  );
};

export default CTASection;
