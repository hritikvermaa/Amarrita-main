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
    <section className="py-36 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-24">
          <div className="inline-block bg-gradient-to-r from-green-100 to-emerald-100 text-green-700 px-8 py-3 rounded-full text-base font-bold mb-8 shadow-sm">
            Why Choose Us
          </div>
          <h2 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold text-gray-900 mb-8 tracking-tight leading-tight">
            Why{' '}
            <span className="bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">Amarita Classes</span>?
          </h2>
          <p className="text-2xl sm:text-3xl text-gray-600 max-w-4xl mx-auto leading-relaxed font-medium">
            We believe in quality over quantity. Here's what makes us different
          </p>
        </div>

        {/* Trust Points Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-10 lg:gap-12 mb-24">
          {trustPoints.map((point, index) => {
            const IconComponent = iconMap[point.icon];
            return (
              <Card 
                key={point.id} 
                className="border-0 hover:shadow-3xl transition-all duration-500 rounded-[2rem] group hover:-translate-y-2 bg-gradient-to-br from-white to-gray-50"
              >
                <CardContent className="p-12">
                  {/* Icon */}
                  <div className="bg-gradient-to-br from-blue-500 to-cyan-500 w-24 h-24 rounded-3xl flex items-center justify-center mb-10 group-hover:scale-110 group-hover:shadow-2xl transition-all duration-500 shadow-lg">
                    <IconComponent className="w-12 h-12 text-white" />
                  </div>
                  
                  {/* Content */}
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mb-5 leading-tight">
                    {point.title}
                  </h3>
                  <p className="text-gray-600 leading-relaxed text-xl">
                    {point.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <div className="text-center">
          <div className="bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 rounded-[2.5rem] p-16 sm:p-20 shadow-2xl ring-1 ring-gray-100">
            <h3 className="text-4xl sm:text-5xl font-extrabold text-gray-900 mb-8 leading-tight">
              Experience the Super 10 Advantage
            </h3>
            <p className="text-2xl text-gray-700 mb-12 max-w-3xl mx-auto leading-relaxed font-medium">
              Join thousands of students who have transformed their academic journey 
              with personalized attention and expert guidance
            </p>
            <div className="flex flex-col sm:flex-row gap-6 justify-center">
              <div className="flex items-center gap-4 bg-white px-8 py-5 rounded-2xl shadow-lg">
                <div className="w-4 h-4 bg-green-500 rounded-full"></div>
                <span className="font-bold text-gray-900 text-lg">Limited Seats Available</span>
              </div>
              <div className="flex items-center gap-4 bg-white px-8 py-5 rounded-2xl shadow-lg">
                <div className="w-4 h-4 bg-blue-500 rounded-full"></div>
                <span className="font-bold text-gray-900 text-lg">Only 10 Students Per Batch</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TrustSection;
