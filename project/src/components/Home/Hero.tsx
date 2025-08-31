import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Users, TrendingUp, Shield, Globe } from 'lucide-react';
import aVideo from '../../assets/a.mp4';

const Hero = () => {
  return (
    <section className="relative text-white overflow-hidden">
      {/* Background Video */}
      <video
        className="absolute inset-0 w-full h-full object-cover"
        src={aVideo}
        autoPlay
        loop
        muted
        playsInline
      />

      {/* Dark Overlay */}
      <div className="absolute inset-0 bg-black/40"></div>

      {/* Content */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
        <div className="text-center max-w-4xl mx-auto">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-8">
            Bridge the Gap Between
            <span className="block text-yellow-400">Ideas & Investment</span>
          </h1>
          <p className="text-xl lg:text-2xl text-white mb-12 leading-relaxed">
            Connect with visionary entrepreneurs and strategic investors in India's premier 
            R&D innovation marketplace. Turn groundbreaking ideas into reality.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-6 justify-center mb-16">
            <Link
              to="/register"
              className="inline-flex items-center justify-center px-8 py-4 border border-transparent text-lg font-medium rounded-xl text-blue-800 bg-white hover:bg-gray-100 transition-all duration-200 transform hover:scale-105 shadow-lg"
            >
              Get Started Today
              <ArrowRight className="ml-2 w-5 h-5" />
            </Link>
            {/* <Link
              to="/projects"
              className="inline-flex items-center justify-center px-8 py-4 border-2 border-white text-lg font-medium rounded-xl text-white hover:bg-white hover:text-blue-800 transition-all duration-200"
            >
              Browse Projects
            </Link> */}
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
            <div className="flex flex-col items-center">
              <Users className="w-12 h-12 text-yellow-400 mb-3" />
              <div className="text-2xl font-bold text-white">500+</div>
              <div className="text-white">Entrepreneurs</div>
            </div>
            <div className="flex flex-col items-center">
              <TrendingUp className="w-12 h-12 text-yellow-400 mb-3" />
              <div className="text-2xl font-bold text-white">₹50Cr+</div>
              <div className="text-white">Funding Raised</div>
            </div>
            <div className="flex flex-col items-center">
              <Shield className="w-12 h-12 text-yellow-400 mb-3" />
              <div className="text-2xl font-bold text-white">100%</div>
              <div className="text-white">Secure Platform</div>
            </div>
            <div className="flex flex-col items-center">
              <Globe className="w-12 h-12 text-yellow-400 mb-3" />
              <div className="text-2xl font-bold text-white">15+</div>
              <div className="text-white">Industries</div>
            </div>
          </div>
        </div>
      </div>

      {/* Decorative elements */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-400 rounded-full opacity-10 -translate-y-32 translate-x-32"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-white rounded-full opacity-10 translate-y-48 -translate-x-48"></div>
    </section>
  );
};

export default Hero;
