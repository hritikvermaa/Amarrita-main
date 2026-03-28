import React from 'react';
import { Card, CardContent } from './ui/card';
import { Users, UserCheck, MessageSquare, TrendingUp, BookCheck, GraduationCap } from 'lucide-react';
import { trustPoints } from '../mock';

const iconMap = {
  Users,
  UserCheck,
  MessageSquare,
  TrendingUp,
  BookCheck,
  GraduationCap
};

const TrustSection = () => {
  return (
    <section className="py-28 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-20">
          <div className="inline-block bg-green-100 text-green-700 px-6 py-2 rounded-full text-sm font-semibold mb-6">
            Why Choose Us
          </div>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-6 tracking-tight">
            Why <span className="text-blue-600">Amarita Classes</span>?
          </h2>
          <p className="text-xl sm:text-2xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            We believe in quality over quantity. Here's what makes us different
          </p>
        </div>

        {/* Trust Points Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10">
          {trustPoints.map((point, index) => {
            const IconComponent = iconMap[point.icon];
            return (
              <Card 
                key={point.id} 
                className="border-2 border-gray-100 hover:border-blue-200 hover:shadow-2xl transition-all duration-300 rounded-3xl group hover:-translate-y-2"
              >
                <CardContent className="p-10">
                  {/* Icon */}
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 w-20 h-20 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 group-hover:shadow-lg transition-all duration-300">
                    <IconComponent className="w-10 h-10 text-blue-600" />
                  </div>
                  
                  {/* Content */}
                  <h3 className="text-2xl font-bold text-gray-900 mb-4 leading-tight">
                    {point.title}
                  </h3>
                  <p className="text-gray-600 leading-relaxed text-lg">
                    {point.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <div className="mt-20 text-center">
          <div className="bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 rounded-3xl p-12 sm:p-16 shadow-xl">
            <h3 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6">
              Experience the Super 10 Advantage
            </h3>
            <p className="text-xl text-gray-700 mb-8 max-w-2xl mx-auto leading-relaxed">
              Join thousands of students who have transformed their academic journey 
              with personalized attention and expert guidance
            </p>
            <div className="flex flex-col sm:flex-row gap-5 justify-center">
              <div className="flex items-center gap-3 bg-white px-6 py-4 rounded-xl shadow-md">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="font-semibold text-gray-900">Limited Seats Available</span>
              </div>
              <div className="flex items-center gap-3 bg-white px-6 py-4 rounded-xl shadow-md">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span className="font-semibold text-gray-900">Only 10 Students Per Batch</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TrustSection;
