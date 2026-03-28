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
    <section className="py-36 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-white via-gray-50 to-white">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-24">
          <div className="inline-block bg-gradient-to-r from-blue-100 to-cyan-100 text-blue-700 px-8 py-3 rounded-full text-base font-bold mb-8 shadow-sm">
            Our Programs
          </div>
          <h2 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold text-gray-900 mb-8 tracking-tight leading-tight">
            Tailored Programs for{' '}
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Every Goal</span>
          </h2>
          <p className="text-2xl sm:text-3xl text-gray-600 max-w-4xl mx-auto leading-relaxed font-medium">
            From building strong foundations to cracking competitive exams, 
            we've got the right program for your child
          </p>
        </div>

        {/* Programs Grid */}
        <div className="grid md:grid-cols-2 gap-12 lg:gap-16">
          {programs.map((program) => {
            const IconComponent = iconMap[program.icon];
            return (
              <Card 
                key={program.id} 
                className="border-0 hover:shadow-3xl transition-all duration-500 rounded-[2rem] overflow-hidden group bg-white"
              >
                <div className={`h-3 bg-gradient-to-r ${program.gradient}`}></div>
                
                <CardContent className="p-12 sm:p-14">
                  {/* Icon and Title */}
                  <div className="flex items-start gap-6 mb-8">
                    <div className={`bg-gradient-to-br ${program.gradient} p-5 rounded-3xl shadow-xl group-hover:scale-110 transition-transform duration-500`}>
                      <IconComponent className="w-10 h-10 text-white" />
                    </div>
                    <div>
                      <h3 className="text-4xl font-extrabold text-gray-900 mb-3 leading-tight">
                        {program.title}
                      </h3>
                      <p className="text-xl text-blue-600 font-bold">
                        {program.subtitle}
                      </p>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-xl text-gray-600 leading-relaxed mb-10">
                    {program.description}
                  </p>

                  {/* Features List */}
                  <div className="space-y-5">
                    {program.features.map((feature, index) => (
                      <div key={index} className="flex items-start gap-4">
                        <div className="bg-green-100 rounded-full p-2 mt-1 flex-shrink-0">
                          <Check className="w-5 h-5 text-green-600" />
                        </div>
                        <span className="text-gray-700 text-lg leading-relaxed font-medium">{feature}</span>
                      </div>
                    ))}
                  </div>

                  {/* Highlight */}
                  <div className="mt-10 pt-10 border-t-2 border-gray-100">
                    <div className="flex items-center gap-4 text-blue-600">
                      <div className="w-3 h-3 bg-blue-600 rounded-full animate-pulse"></div>
                      <span className="font-bold text-lg">Maximum 10 students per batch</span>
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
