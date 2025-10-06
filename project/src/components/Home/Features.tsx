import React from 'react';
import { Users, TrendingUp, Shield, Zap, Target, Globe } from 'lucide-react';

const Features: React.FC = () => {
  const features = [
    {
      icon: Users,
      title: 'For Entrepreneurs',
      description: 'Upload multiple projects, receive expert evaluations, and connect with investors.',
      gradient: 'from-blue-500 to-blue-700',
      price: '₹2360/year',
      benefits: ['Project uploads', 'Weekly evaluations', 'MVP support', 'Go-to-market guidance']
    },
    {
      icon: TrendingUp,
      title: 'For Investors',
      description: 'Discover curated high-potential startups across multiple industries.',
      gradient: 'from-green-500 to-green-700',
      price: '₹11,800 one-time',
      benefits: ['Curated projects', 'Direct communication', 'Market analysis', 'Financial projections']
    },
    {
      icon: Shield,
      title: 'Secure & Trusted',
      description: 'Bank-grade security with verified user profiles and secure transactions.',
      gradient: 'from-purple-500 to-purple-700',
      price: 'Included',
      benefits: ['Data encryption', 'Verified profiles', 'Secure payments', 'Privacy protection']
    },
    {
      icon: Zap,
      title: 'AI-Powered Matching',
      description: 'Smart algorithms connect the right entrepreneurs with suitable investors.',
      gradient: 'from-orange-500 to-red-500',
      price: 'Coming Soon',
      benefits: ['Smart matching', 'Project ranking', 'Market insights', 'Predictive analytics']
    },
    {
      icon: Target,
      title: 'Industry Focus',
      description: 'Specialized support for Technology, Healthcare, Education, and more.',
      gradient: 'from-pink-500 to-pink-700',
      price: 'All Plans',
      benefits: ['15+ Industries', 'Expert mentors', 'Sector insights', 'Network access']
    },
    {
      icon: Globe,
      title: 'Global Reach',
      description: 'Connect with investors and partners beyond geographical boundaries.',
      gradient: 'from-teal-500 to-teal-700',
      price: 'Phase 4',
      benefits: ['International access', 'Cross-border funding', 'Global partnerships', 'Export support']
    }
  ];

  return (
    <section className="py-24 bg-gradient-to-b from-gray-50 to-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center mb-20">
          <h2 className="text-4xl lg:text-5xl font-extrabold text-gray-900 mb-6">
            Why Choose <span className="text-blue-600">R&D Ideal Bridge?</span>
          </h2>
          <p className="text-lg lg:text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Our platform provides everything you need to transform ideas into successful businesses, 
            combining <span className="text-blue-600 font-medium"> innovation</span>, 
            <span className="text-green-600 font-medium"> investment</span>, and 
            <span className="text-purple-600 font-medium"> trust</span>.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {features.map((feature, index) => (
            <div
              key={index}
              className="group bg-white/90 backdrop-blur rounded-3xl shadow-md hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border border-gray-100"
            >
              <div className="p-8">
                {/* Icon */}
                <div
                  className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-6 
                  bg-gradient-to-r ${feature.gradient} shadow-lg group-hover:scale-110 transition-transform duration-300`}
                >
                  <feature.icon className="w-8 h-8 text-white" />
                </div>

                {/* Title + Desc */}
                <h3 className="text-2xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600 mb-5 leading-relaxed">{feature.description}</p>

                {/* Price Badge */}
                <div className="mb-6">
                  <span className="inline-flex items-center px-4 py-1.5 rounded-full text-sm font-semibold bg-gray-100 text-gray-700 shadow-sm">
                    {feature.price}
                  </span>
                </div>

                {/* Benefits */}
                <ul className="space-y-3">
                  {feature.benefits.map((benefit, idx) => (
                    <li
                      key={idx}
                      className="flex items-center text-sm text-gray-700 group-hover:text-gray-900 transition-colors"
                    >
                      <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                      {benefit}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Background Decoration */}
      <div className="absolute top-10 right-20 w-72 h-72 bg-blue-100 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-pulse"></div>
      <div className="absolute bottom-10 left-20 w-96 h-96 bg-pink-100 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-pulse"></div>
    </section>
  );
};

export default Features;
