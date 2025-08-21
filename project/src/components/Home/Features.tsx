import React from 'react';
import { Users, TrendingUp, Shield, Zap, Target, Globe } from 'lucide-react';

const Features: React.FC = () => {
  const features = [
    {
      icon: Users,
      title: 'For Entrepreneurs',
      description: 'Upload multiple projects, receive expert evaluations, and connect with investors.',
      color: 'bg-blue-500',
      price: '₹2,000/year',
      benefits: ['Project uploads', 'Weekly evaluations', 'MVP support', 'Go-to-market guidance']
    },
    {
      icon: TrendingUp,
      title: 'For Investors',
      description: 'Discover curated high-potential startups across multiple industries.',
      color: 'bg-green-500',
      price: '₹5,000 one-time',
      benefits: ['Curated projects', 'Direct communication', 'Market analysis', 'Financial projections']
    },
    {
      icon: Shield,
      title: 'Secure & Trusted',
      description: 'Bank-grade security with verified user profiles and secure transactions.',
      color: 'bg-purple-500',
      price: 'Included',
      benefits: ['Data encryption', 'Verified profiles', 'Secure payments', 'Privacy protection']
    },
    {
      icon: Zap,
      title: 'AI-Powered Matching',
      description: 'Smart algorithms connect the right entrepreneurs with suitable investors.',
      color: 'bg-orange-500',
      price: 'Coming Soon',
      benefits: ['Smart matching', 'Project ranking', 'Market insights', 'Predictive analytics']
    },
    {
      icon: Target,
      title: 'Industry Focus',
      description: 'Specialized support for Technology, Healthcare, Education, and more.',
      color: 'bg-pink-500',
      price: 'All Plans',
      benefits: ['15+ Industries', 'Expert mentors', 'Sector insights', 'Network access']
    },
    {
      icon: Globe,
      title: 'Global Reach',
      description: 'Connect with investors and partners beyond geographical boundaries.',
      color: 'bg-teal-500',
      price: 'Phase 4',
      benefits: ['International access', 'Cross-border funding', 'Global partnerships', 'Export support']
    }
  ];

  return (
    <section className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
            Why Choose R&D Idea Bridge?
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Our comprehensive platform provides everything you need to turn innovative ideas 
            into successful businesses with the right investment and support.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div
              key={index}
              className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-300 overflow-hidden group"
            >
              <div className="p-8">
                <div className={`${feature.color} w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-200`}>
                  <feature.icon className="w-8 h-8 text-white" />
                </div>
                
                <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600 mb-4 leading-relaxed">{feature.description}</p>
                
                <div className="mb-6">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-700">
                    {feature.price}
                  </span>
                </div>
                
                <ul className="space-y-2">
                  {feature.benefits.map((benefit, idx) => (
                    <li key={idx} className="flex items-center text-sm text-gray-600">
                      <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mr-3"></div>
                      {benefit}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;