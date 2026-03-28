import React from 'react';
import { Mail, Phone, MapPin, Instagram, Facebook, Youtube } from 'lucide-react';

const Footer = () => {
  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      const navbarHeight = 80;
      const elementPosition = element.offsetTop - navbarHeight;
      window.scrollTo({
        top: elementPosition,
        behavior: 'smooth'
      });
    }
  };

  return (
    <footer id="contact" className="bg-gray-900 text-gray-300">
      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand Section with Logo */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <img 
                src="/logo.svg" 
                alt="Amarita Classes Logo" 
                className="h-14 w-14 object-contain bg-white p-2 rounded-lg"
              />
              <div>
                <h3 className="text-2xl font-bold text-white">
                  Amarita Classes
                </h3>
                <p className="text-lg text-blue-400 font-semibold">
                  Focused Learning, Better Results
                </p>
              </div>
            </div>
            <p className="text-gray-400 leading-relaxed mb-6 text-base">
              We believe in quality over quantity. Our Super 10 program ensures every student 
              gets the personal attention they deserve to excel in their academic journey.
            </p>
            
            {/* Contact Info */}
            <div className="space-y-3">
              <a 
                href="tel:+918368118716" 
                className="flex items-center gap-3 text-gray-300 hover:text-blue-400 transition-colors text-base group"
              >
                <div className="bg-gray-800 p-2 rounded-lg group-hover:bg-blue-600 transition-colors">
                  <Phone className="w-5 h-5" />
                </div>
                <span>+91 8368118716</span>
              </a>
              <a 
                href="mailto:amaritclasses@gmail.com" 
                className="flex items-center gap-3 text-gray-300 hover:text-blue-400 transition-colors text-base group"
              >
                <div className="bg-gray-800 p-2 rounded-lg group-hover:bg-blue-600 transition-colors">
                  <Mail className="w-5 h-5" />
                </div>
                <span>amaritclasses@gmail.com</span>
              </a>
              <div className="flex items-start gap-3 text-gray-300 text-base">
                <div className="bg-gray-800 p-2 rounded-lg flex-shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <span>C-83 Phase 1, Katwaria Sarai,<br />New Delhi - 110016</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-bold text-lg mb-4">Quick Links</h4>
            <ul className="space-y-3">
              <li>
                <a href="#" className="hover:text-blue-400 transition-colors text-base">
                  Home
                </a>
              </li>
              <li>
                <button onClick={() => scrollToSection('demo')} className="hover:text-blue-400 transition-colors text-base">
                  Book Demo
                </button>
              </li>
              <li>
                <button onClick={() => scrollToSection('pricing')} className="hover:text-blue-400 transition-colors text-base">
                  Pricing
                </button>
              </li>
              <li>
                <button onClick={() => scrollToSection('contact')} className="hover:text-blue-400 transition-colors text-base">
                  Contact
                </button>
              </li>
            </ul>
          </div>

          {/* Social Media */}
          <div>
            <h4 className="text-white font-bold text-lg mb-4">Follow Us</h4>
            <p className="text-gray-400 mb-4 text-base">
              Connect with us on social media
            </p>
            <div className="flex gap-3">
              <a 
                href="https://www.instagram.com/amritaclasses2025" 
                target="_blank"
                rel="noopener noreferrer"
                className="w-11 h-11 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-gradient-to-br hover:from-purple-600 hover:to-pink-600 transition-all duration-300 hover:scale-110"
                aria-label="Instagram"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a 
                href="https://www.facebook.com/share/19wVgfy2b3" 
                target="_blank"
                rel="noopener noreferrer"
                className="w-11 h-11 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-blue-600 transition-all duration-300 hover:scale-110"
                aria-label="Facebook"
              >
                <Facebook className="w-5 h-5" />
              </a>
              <a 
                href="https://youtube.com/@amritaclassescbse" 
                target="_blank"
                rel="noopener noreferrer"
                className="w-11 h-11 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-red-600 transition-all duration-300 hover:scale-110"
                aria-label="YouTube"
              >
                <Youtube className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-gray-800">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-gray-400 text-sm">
              © 2025 Amarita Classes. All rights reserved.
            </p>
            <div className="flex gap-6 text-sm">
              <a href="#" className="text-gray-400 hover:text-blue-400 transition-colors">
                Privacy Policy
              </a>
              <a href="#" className="text-gray-400 hover:text-blue-400 transition-colors">
                Terms of Service
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
