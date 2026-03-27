import React from 'react';
import { Card, CardContent } from './ui/card';
import { Star } from 'lucide-react';
import { testimonials } from '../mock';

const Testimonials = () => {
  return (
    <section className="py-28 px-4 sm:px-6 lg:px-8 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-20">
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-6 tracking-tight">
            What Parents <span className="text-blue-600">Say About Us</span>
          </h2>
          <p className="text-xl sm:text-2xl text-gray-600 leading-relaxed">
            Real feedback from real parents who chose Super 10
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10 mb-20">
          {testimonials.map((testimonial) => (
            <Card 
              key={testimonial.id} 
              className="border-2 border-gray-100 hover:border-blue-200 hover:shadow-2xl transition-all duration-300 rounded-3xl hover:-translate-y-1"
            >
              <CardContent className="p-10">
                {/* Rating Stars */}
                <div className="flex gap-1 mb-6">
                  {[...Array(testimonial.rating)].map((_, index) => (
                    <Star key={index} className="w-6 h-6 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>

                {/* Testimonial Text */}
                <p className="text-gray-700 leading-relaxed mb-8 italic text-lg">
                  "{testimonial.text}"
                </p>

                {/* Parent Info */}
                <div className="flex items-center gap-4 pt-6 border-t border-gray-100">
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center text-blue-600 font-bold text-xl flex-shrink-0">
                    {testimonial.name.split(' ')[1][0]}
                  </div>
                  <div>
                    <div className="font-bold text-gray-900 text-lg">
                      {testimonial.name}
                    </div>
                    <div className="text-sm text-gray-600 mt-0.5">
                      Parent of {testimonial.studentName} • {testimonial.grade}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Additional Social Proof */}
        <div className="bg-white rounded-3xl p-12 sm:p-16 shadow-xl ring-1 ring-gray-100">
          <div className="grid sm:grid-cols-3 gap-12 text-center">
            <div>
              <div className="text-5xl sm:text-6xl font-bold text-blue-600 mb-3">500+</div>
              <div className="text-gray-600 text-lg font-medium">Happy Students</div>
            </div>
            <div>
              <div className="text-5xl sm:text-6xl font-bold text-blue-600 mb-3">95%</div>
              <div className="text-gray-600 text-lg font-medium">Results Improvement</div>
            </div>
            <div>
              <div className="text-5xl sm:text-6xl font-bold text-blue-600 mb-3">4.9/5</div>
              <div className="text-gray-600 text-lg font-medium">Parent Rating</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
