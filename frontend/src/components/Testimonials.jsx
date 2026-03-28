import React from 'react';
import { Card, CardContent } from './ui/card';
import { Star } from 'lucide-react';
import { testimonials } from '../mock';

const Testimonials = () => {
  return (
    <section className="py-36 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-24">
          <div className="inline-block bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700 px-8 py-3 rounded-full text-base font-bold mb-8 shadow-sm">
            Success Stories
          </div>
          <h2 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold text-gray-900 mb-8 tracking-tight leading-tight">
            What Parents{' '}
            <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">Say About Us</span>
          </h2>
          <p className="text-2xl sm:text-3xl text-gray-600 leading-relaxed font-medium max-w-4xl mx-auto">
            Real feedback from real parents who chose Super 10
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-10 lg:gap-12 mb-24">
          {testimonials.map((testimonial) => (
            <Card 
              key={testimonial.id} 
              className="border-0 hover:shadow-3xl transition-all duration-500 rounded-[2rem] hover:-translate-y-2 bg-white"
            >
              <CardContent className="p-12">
                {/* Rating Stars */}
                <div className="flex gap-2 mb-8">
                  {[...Array(testimonial.rating)].map((_, index) => (
                    <Star key={index} className="w-7 h-7 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>

                {/* Testimonial Text */}
                <p className="text-gray-700 leading-relaxed mb-10 italic text-xl font-medium">
                  "{testimonial.text}"
                </p>

                {/* Parent Info */}
                <div className="flex items-center gap-5 pt-8 border-t-2 border-gray-100">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-extrabold text-2xl flex-shrink-0 shadow-lg">
                    {testimonial.name.split(' ')[1][0]}
                  </div>
                  <div>
                    <div className="font-extrabold text-gray-900 text-xl mb-1">
                      {testimonial.name}
                    </div>
                    <div className="text-base text-gray-600 font-medium">
                      Parent of {testimonial.studentName} • {testimonial.grade}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Additional Social Proof */}
        <div className="bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 rounded-[2.5rem] p-16 sm:p-20 shadow-2xl ring-1 ring-gray-100">
          <div className="grid sm:grid-cols-3 gap-12 text-center">
            <div>
              <div className="text-6xl sm:text-7xl font-extrabold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent mb-4">500+</div>
              <div className="text-gray-700 text-xl font-bold">Happy Students</div>
            </div>
            <div>
              <div className="text-6xl sm:text-7xl font-extrabold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-4">95%</div>
              <div className="text-gray-700 text-xl font-bold">Results Improvement</div>
            </div>
            <div>
              <div className="text-6xl sm:text-7xl font-extrabold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-4">4.9/5</div>
              <div className="text-gray-700 text-xl font-bold">Parent Rating</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
