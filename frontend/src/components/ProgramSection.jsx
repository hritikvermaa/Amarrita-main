import React from 'react';
import { Card, CardContent } from './ui/card';
import { BookOpen, Trophy, Check } from 'lucide-react';
import { programs } from '../mock';

const iconMap = {
  BookOpen,
  Trophy
};

const ProgramSection = () => {
  return (
    <section className="py-28 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-white to-gray-50">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-20">
          <div className="inline-block bg-blue-100 text-blue-700 px-6 py-2 rounded-full text-sm font-semibold mb-6">
            Our Programs
          </div>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-6 tracking-tight">
            Tailored Programs for <span className="text-blue-600">Every Goal</span>
          </h2>
          <p className="text-xl sm:text-2xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            From building strong foundations to cracking competitive exams, 
            we've got the right program for your child
          </p>
        </div>

        {/* Programs Grid */}
        <div className="grid md:grid-cols-2 gap-10 lg:gap-12">
          {programs.map((program) => {
            const IconComponent = iconMap[program.icon];
            return (
              <Card 
                key={program.id} 
                className="border-2 border-gray-200 hover:border-blue-300 hover:shadow-2xl transition-all duration-300 rounded-3xl overflow-hidden group"
              >
                <div className={`h-2 bg-gradient-to-r ${program.gradient}`}></div>
                
                <CardContent className="p-10 sm:p-12">
                  {/* Icon and Title */}
                  <div className="flex items-start gap-5 mb-6">
                    <div className={`bg-gradient-to-br ${program.gradient} p-4 rounded-2xl shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                      <IconComponent className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <h3 className="text-3xl font-bold text-gray-900 mb-2">
                        {program.title}
                      </h3>
                      <p className="text-lg text-blue-600 font-semibold">
                        {program.subtitle}
                      </p>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-lg text-gray-600 leading-relaxed mb-8">
                    {program.description}
                  </p>

                  {/* Features List */}
                  <div className="space-y-4">
                    {program.features.map((feature, index) => (
                      <div key={index} className="flex items-start gap-3">
                        <div className="bg-green-100 rounded-full p-1.5 mt-0.5 flex-shrink-0">
                          <Check className="w-4 h-4 text-green-600" />
                        </div>
                        <span className="text-gray-700 text-base leading-relaxed">{feature}</span>
                      </div>
                    ))}
                  </div>

                  {/* Highlight */}
                  <div className="mt-8 pt-8 border-t border-gray-200">
                    <div className="flex items-center gap-3 text-blue-600">
                      <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse"></div>
                      <span className="font-semibold text-base">Maximum 10 students per batch</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ProgramSection;
