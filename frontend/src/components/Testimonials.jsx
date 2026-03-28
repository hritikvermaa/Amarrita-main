import React from 'react';
import { Card, CardContent } from './ui/card';
import { Star } from 'lucide-react';
import { testimonials } from '../mock';

const Testimonials = () => {
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <div className="inline-block bg-purple-100 text-purple-700 px-6 py-2 rounded-full text-sm font-bold mb-6">
            Success Stories
          </div>
          <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4 tracking-tight">
            What Parents <span className="text-blue-600">Say About Us</span>
          </h2>
          <p className="text-xl text-gray-600 leading-relaxed">
            Real feedback from real parents who chose Super 10
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-16">
          {testimonials.map((testimonial) => (
            <Card 
              key={testimonial.id} 
              className="border-2 border-gray-100 hover:border-blue-200 hover:shadow-xl transition-all duration-300 rounded-2xl hover:-translate-y-1"
            >
              <CardContent className="p-8">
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
                  <div className="w-14 h-14 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold text-xl flex-shrink-0">
                    {testimonial.name.split(' ')[1][0]}
                  </div>
                  <div>
                    <div className="font-bold text-gray-900 text-lg">
                      {testimonial.name}
                    </div>
                    <div className="text-sm text-gray-600">
                      Parent of {testimonial.studentName} • {testimonial.grade}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Additional Social Proof */}
        <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-3xl p-12 shadow-lg">
          <div className="grid sm:grid-cols-3 gap-10 text-center">
            <div>
              <div className="text-5xl font-bold text-blue-600 mb-2">500+</div>
              <div className="text-gray-700 text-lg font-medium">Happy Students</div>
            </div>
            <div>
              <div className="text-5xl font-bold text-purple-600 mb-2">95%</div>
              <div className="text-gray-700 text-lg font-medium">Results Improvement</div>
            </div>
            <div>
              <div className="text-5xl font-bold text-green-600 mb-2">4.9/5</div>
              <div className="text-gray-700 text-lg font-medium">Parent Rating</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
