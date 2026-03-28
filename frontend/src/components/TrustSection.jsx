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
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-block bg-green-100 text-green-700 px-6 py-2 rounded-full text-sm font-bold mb-6">
            Why Choose Us
          </div>
          <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4 tracking-tight">
            Why <span className="text-blue-600">Amarita Classes</span>?
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            We believe in quality over quantity. Here's what makes us different
          </p>
        </div>

        {/* Trust Points Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {trustPoints.map((point, index) => {
            const IconComponent = iconMap[point.icon];
            return (
              <Card 
                key={point.id} 
                className="border-2 border-gray-100 hover:border-blue-200 hover:shadow-xl transition-all duration-300 rounded-2xl group hover:-translate-y-1"
              >
                <CardContent className="p-8">
                  {/* Icon */}
                  <div className="bg-blue-500 w-16 h-16 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:shadow-lg transition-all duration-300 shadow-md">
                    <IconComponent className="w-8 h-8 text-white" />
                  </div>
                  
                  {/* Content */}
                  <h3 className="text-2xl font-bold text-gray-900 mb-4 leading-tight">
                    {point.title}
                  </h3>
                  <p className="text-gray-600 leading-relaxed text-base">
                    {point.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <div className="mt-16 text-center">
          <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-3xl p-12 shadow-lg">
            <h3 className="text-3xl font-bold text-gray-900 mb-4">
              Experience the Super 10 Advantage
            </h3>
            <p className="text-lg text-gray-700 mb-8 max-w-2xl mx-auto leading-relaxed">
              Join thousands of students who have transformed their academic journey 
              with personalized attention and expert guidance
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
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
