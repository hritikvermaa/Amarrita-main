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
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <img 
              src="/logo.svg" 
              alt="Amarita Classes Logo" 
              className="h-12 w-12 object-contain"
            />
            <div className="flex flex-col">
              <h1 className="text-2xl font-bold text-blue-600">
                Amarita Classes
              </h1>
              <span className="text-xs text-gray-600 font-medium">Super 10 Batches</span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            <a 
              href="#" 
              className="text-gray-700 hover:text-blue-600 font-medium text-base transition-colors"
            >
              Home
            </a>
            <button 
              onClick={scrollToDemo}
              className="text-gray-700 hover:text-blue-600 font-medium text-base transition-colors"
            >
              Demo
            </button>
            <a 
              href="#pricing" 
              className="text-gray-700 hover:text-blue-600 font-medium text-base transition-colors"
            >
              Pricing
            </a>
            <a 
              href="#contact" 
              className="text-gray-700 hover:text-blue-600 font-medium text-base transition-colors"
            >
              Contact
            </a>
            <Button 
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-5 rounded-lg font-semibold shadow-md hover:shadow-lg transition-all duration-300"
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
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-200">
            <nav className="flex flex-col gap-4">
              <a 
                href="#" 
                className="text-gray-700 hover:text-blue-600 font-medium transition-colors py-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                Home
              </a>
              <button 
                onClick={scrollToDemo}
                className="text-gray-700 hover:text-blue-600 font-medium transition-colors py-2 text-left"
              >
                Demo
              </button>
              <a 
                href="#pricing" 
                className="text-gray-700 hover:text-blue-600 font-medium transition-colors py-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                Pricing
              </a>
              <a 
                href="#contact" 
                className="text-gray-700 hover:text-blue-600 font-medium transition-colors py-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                Contact
              </a>
              <Button 
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold w-full"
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
