import React from 'react';
import { Card, CardContent } from './ui/card';
import { Users, UserCheck, Zap, BarChart3, TrendingUp } from 'lucide-react';
import { benefits } from '../mock';

const iconMap = {
  Users,
  UserCheck,
  Zap,
  BarChart3,
  TrendingUp
};

const Benefits = () => {
  return (
    <section className="py-28 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-20">
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-6 tracking-tight">
            Why Choose <span className="text-blue-600">Super 10</span>?
          </h2>
          <p className="text-xl sm:text-2xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Experience the difference of personalized education with our exclusive small batch program
          </p>
        </div>

        {/* Benefits Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10 mb-20">
          {benefits.map((benefit, index) => {
            const IconComponent = iconMap[benefit.icon];
            return (
              <Card 
                key={benefit.id} 
                className="border-2 border-gray-100 hover:border-blue-200 hover:shadow-2xl transition-all duration-300 rounded-2xl group hover:-translate-y-1"
              >
                <CardContent className="p-10">
                  <div className="bg-blue-50 w-20 h-20 rounded-2xl flex items-center justify-center mb-8 group-hover:bg-blue-100 group-hover:scale-110 transition-all duration-300 shadow-sm">
                    <IconComponent className="w-10 h-10 text-blue-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-4 leading-tight">
                    {benefit.title}
                  </h3>
                  <p className="text-gray-600 leading-relaxed text-lg">
                    {benefit.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Additional emphasis */}
        <div className="bg-gradient-to-br from-blue-50 to-blue-100/50 rounded-3xl p-10 sm:p-16 text-center shadow-lg ring-1 ring-blue-100">
          <div className="max-w-4xl mx-auto">
            <h3 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6">
              Small Batches, Big Results
            </h3>
            <p className="text-xl text-gray-700 leading-relaxed">
              Our Super 10 program ensures that no student is left behind. With only 10 students per batch, 
              teachers can focus on each child's unique learning needs, track progress closely, and provide 
              immediate support when needed.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Benefits;
