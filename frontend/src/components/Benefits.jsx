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
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            Why Choose <span className="text-blue-600">Super 10</span>?
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Experience the difference of personalized education with our exclusive small batch program
          </p>
        </div>

        {/* Benefits Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {benefits.map((benefit, index) => {
            const IconComponent = iconMap[benefit.icon];
            return (
              <Card 
                key={benefit.id} 
                className="border-2 border-gray-100 hover:border-blue-200 hover:shadow-xl transition-all duration-300 rounded-2xl group"
              >
                <CardContent className="p-8">
                  <div className="bg-blue-50 w-16 h-16 rounded-xl flex items-center justify-center mb-6 group-hover:bg-blue-100 transition-colors duration-300">
                    <IconComponent className="w-8 h-8 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">
                    {benefit.title}
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    {benefit.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Additional emphasis */}
        <div className="mt-16 bg-blue-50 rounded-2xl p-8 sm:p-12 text-center">
          <div className="max-w-3xl mx-auto">
            <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">
              Small Batches, Big Results
            </h3>
            <p className="text-lg text-gray-700 leading-relaxed">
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
