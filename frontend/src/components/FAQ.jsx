import React from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from './ui/accordion';
import { faqs } from '../mock';

const FAQ = () => {
  return (
    <section className="py-28 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-6 tracking-tight">
            Frequently Asked <span className="text-blue-600">Questions</span>
          </h2>
          <p className="text-xl sm:text-2xl text-gray-600 leading-relaxed">
            Everything you need to know about Super 10
          </p>
        </div>

        <Accordion type="single" collapsible className="space-y-5">
          {faqs.map((faq) => (
            <AccordionItem 
              key={faq.id} 
              value={`item-${faq.id}`}
              className="border-2 border-gray-100 rounded-2xl px-8 hover:border-blue-200 hover:shadow-lg transition-all duration-300"
            >
              <AccordionTrigger className="text-left font-bold text-gray-900 hover:text-blue-600 py-6 text-lg">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className="text-gray-600 leading-relaxed pb-6 text-base">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>

        {/* Contact CTA */}
        <div className="mt-16 text-center bg-gradient-to-br from-blue-50 to-blue-100/30 rounded-3xl p-10 shadow-sm">
          <h3 className="text-2xl font-bold text-gray-900 mb-3">
            Still have questions?
          </h3>
          <p className="text-gray-600 mb-6 text-lg leading-relaxed">
            Our team is here to help you make the best decision for your child's education.
          </p>
          <a 
            href="tel:+918368118716" 
            className="text-blue-600 font-bold text-lg hover:text-blue-700 transition-colors inline-flex items-center gap-2"
          >
            Call us at +91 83681 18716
          </a>
        </div>
      </div>
    </section>
  );
};

export default FAQ;
