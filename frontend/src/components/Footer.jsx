import React from 'react';
import { Mail, Phone, MapPin, Facebook, Instagram, Youtube } from 'lucide-react';

const Footer = () => {
  const scrollToDemo = () => {
    const demoSection = document.getElementById('demo-booking');
    if (demoSection) {
      demoSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="bg-gray-900 text-gray-300">
      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-16">
          {/* Brand Section */}
          <div className="lg:col-span-2">
            <h3 className="text-3xl font-bold text-white mb-4">
              Amarita Classes
            </h3>
            <p className="text-xl text-blue-400 mb-6 font-semibold">
              Focused Learning, Better Results
            </p>
            <p className="text-gray-400 leading-relaxed mb-8 text-base">
              We believe in quality over quantity. Our Super 10 program ensures every student 
              gets the personal attention they deserve to excel in their academic journey.
            </p>
            
            {/* Contact Info */}
            <div className="space-y-4">
              <a 
                href="tel:+919876543210" 
                className="flex items-center gap-3 text-gray-300 hover:text-blue-400 transition-colors text-base"
              >
                <Phone className="w-5 h-5" />
                <span>+91 98765 43210</span>
              </a>
              <a 
                href="mailto:info@amaritaclasses.com" 
                className="flex items-center gap-3 text-gray-300 hover:text-blue-400 transition-colors text-base"
              >
                <Mail className="w-5 h-5" />
                <span>info@amaritaclasses.com</span>
              </a>
              <div className="flex items-start gap-3 text-gray-300 text-base">
                <MapPin className="w-5 h-5 mt-1 flex-shrink-0" />
                <span>123 Education Lane,<br />Mumbai, Maharashtra 400001</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-bold text-xl mb-6">Quick Links</h4>
            <ul className="space-y-4">
              <li>
                <a href="#" className="hover:text-blue-400 transition-colors text-base">
                  About Us
                </a>
              </li>
              <li>
                <button onClick={scrollToDemo} className="hover:text-blue-400 transition-colors text-base">
                  Book Demo
                </button>
              </li>
              <li>
                <a href="#" className="hover:text-blue-400 transition-colors text-base">
                  Our Programs
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-blue-400 transition-colors text-base">
                  Success Stories
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-blue-400 transition-colors text-base">
                  Contact
                </a>
              </li>
            </ul>
          </div>

          {/* Legal & Resources */}
          <div>
            <h4 className="text-white font-bold text-xl mb-6">Resources</h4>
            <ul className="space-y-4">
              <li>
                <a href="#" className="hover:text-blue-400 transition-colors text-base">
                  Terms of Service
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-blue-400 transition-colors text-base">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-blue-400 transition-colors text-base">
                  Refund Policy
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-blue-400 transition-colors text-base">
                  FAQs
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-blue-400 transition-colors text-base">
                  Blog
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Social Media */}
        <div className="mt-16 pt-10 border-t border-gray-800">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-8">
            <div className="flex gap-5">
              <a 
                href="#" 
                className="w-12 h-12 bg-gray-800 rounded-xl flex items-center justify-center hover:bg-blue-600 transition-all duration-300 hover:scale-110"
                aria-label="Facebook"
              >
                <Facebook className="w-5 h-5" />
              </a>
              <a 
                href="#" 
                className="w-12 h-12 bg-gray-800 rounded-xl flex items-center justify-center hover:bg-blue-600 transition-all duration-300 hover:scale-110"
                aria-label="Instagram"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a 
                href="#" 
                className="w-12 h-12 bg-gray-800 rounded-xl flex items-center justify-center hover:bg-blue-600 transition-all duration-300 hover:scale-110"
                aria-label="YouTube"
              >
                <Youtube className="w-5 h-5" />
              </a>
            </div>

            <p className="text-gray-400 text-base">
              © 2025 Amarita Classes. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
