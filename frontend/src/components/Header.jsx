import React, { useState } from 'react';
import { Button } from './ui/button';
import { Menu, X } from 'lucide-react';

const Header = ({ onBookDemo }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scrollToDemo = () => {
    const demoSection = document.getElementById('demo-booking');
    if (demoSection) {
      demoSection.scrollIntoView({ behavior: 'smooth' });
    }
    setMobileMenuOpen(false);
  };

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm backdrop-blur-sm bg-white/95">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-24">
          {/* Logo */}
          <div className="flex items-center">
            <h1 className="text-3xl font-bold text-blue-600 tracking-tight">
              Amarita Classes
            </h1>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-10">
            <a 
              href="#" 
              className="text-gray-700 hover:text-blue-600 font-medium text-base transition-colors"
            >
              Home
            </a>
            <a 
              href="#" 
              className="text-gray-700 hover:text-blue-600 font-medium text-base transition-colors"
            >
              About
            </a>
            <a 
              href="#" 
              className="text-gray-700 hover:text-blue-600 font-medium text-base transition-colors"
            >
              Programs
            </a>
            <a 
              href="#" 
              className="text-gray-700 hover:text-blue-600 font-medium text-base transition-colors"
            >
              Contact
            </a>
            <Button 
              className="bg-blue-600 hover:bg-blue-700 text-white px-7 py-5 rounded-xl font-semibold shadow-md hover:shadow-lg transition-all duration-300 hover:scale-105"
              onClick={scrollToDemo}
            >
              Book Free Demo
            </Button>
          </nav>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden text-gray-700 hover:text-blue-600 transition-colors p-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? (
              <X className="w-7 h-7" />
            ) : (
              <Menu className="w-7 h-7" />
            )}
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden py-6 border-t border-gray-200">
            <nav className="flex flex-col gap-5">
              <a 
                href="#" 
                className="text-gray-700 hover:text-blue-600 font-medium transition-colors py-3 text-base"
                onClick={() => setMobileMenuOpen(false)}
              >
                Home
              </a>
              <a 
                href="#" 
                className="text-gray-700 hover:text-blue-600 font-medium transition-colors py-3 text-base"
                onClick={() => setMobileMenuOpen(false)}
              >
                About
              </a>
              <a 
                href="#" 
                className="text-gray-700 hover:text-blue-600 font-medium transition-colors py-3 text-base"
                onClick={() => setMobileMenuOpen(false)}
              >
                Programs
              </a>
              <a 
                href="#" 
                className="text-gray-700 hover:text-blue-600 font-medium transition-colors py-3 text-base"
                onClick={() => setMobileMenuOpen(false)}
              >
                Contact
              </a>
              <Button 
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-4 rounded-xl font-semibold w-full text-base"
                onClick={scrollToDemo}
              >
                Book Free Demo
              </Button>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
