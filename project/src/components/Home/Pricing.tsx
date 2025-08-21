import React from 'react';
import { Link } from 'react-router-dom';
import { Check, Star } from 'lucide-react';

const Pricing: React.FC = () => {
  const plans = [
    {
      name: 'Entrepreneur',
      price: '₹2,000',
      period: 'per year',
      description: 'Perfect for innovators ready to showcase their ideas',
      features: [
        'Upload multiple projects (6-month cycle)',
        'Weekly/bi-weekly evaluations',
        'MVP development support',
        'Financial modeling assistance',
        'Go-to-market strategy guidance',
        'Access to mentor network',
        'Project analytics dashboard',
        'Direct investor communication'
      ],
      popular: false,
      cta: 'Start as Entrepreneur',
      color: 'blue'
    },
    {
      name: 'Investor',
      price: '₹5,000',
      period: 'one-time (valid until investment)',
      description: 'For investors seeking high-potential startups',
      features: [
        'Browse all curated projects',
        'Advanced filtering and search',
        'Detailed project information',
        'Market analysis and projections',
        'Direct entrepreneur communication',
        'Investment tracking tools',
        'Industry insights and reports',
        'Priority access to new projects'
      ],
      popular: true,
      cta: 'Join as Investor',
      color: 'green'
    }
  ];

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
            Simple, Transparent Pricing
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Choose the plan that fits your role in the innovation ecosystem. 
            No hidden fees, no complicated tiers.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {plans.map((plan, index) => (
            <div
              key={index}
              className={`relative bg-white rounded-3xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden ${
                plan.popular ? 'border-2 border-green-500' : 'border border-gray-200'
              }`}
            >
              {plan.popular && (
                <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                  <div className="bg-green-500 text-white px-4 py-1 rounded-full text-sm font-medium flex items-center space-x-1">
                    <Star className="w-4 h-4" />
                    <span>Most Popular</span>
                  </div>
                </div>
              )}
              
              <div className="p-8 lg:p-10">
                <div className="text-center mb-8">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                  <p className="text-gray-600 mb-6">{plan.description}</p>
                  
                  <div className="mb-6">
                    <span className="text-4xl lg:text-5xl font-bold text-gray-900">{plan.price}</span>
                    <span className="text-gray-600 ml-2">/{plan.period}</span>
                  </div>
                </div>

                <ul className="space-y-4 mb-8">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start">
                      <div className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center mr-3 mt-0.5 ${
                        plan.color === 'blue' ? 'bg-blue-100' : 'bg-green-100'
                      }`}>
                        <Check className={`w-4 h-4 ${
                          plan.color === 'blue' ? 'text-blue-600' : 'text-green-600'
                        }`} />
                      </div>
                      <span className="text-gray-700 leading-relaxed">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  to="/register"
                  className={`block w-full text-center py-4 px-6 rounded-xl font-medium transition-all duration-200 ${
                    plan.popular
                      ? 'bg-green-600 text-white hover:bg-green-700 shadow-lg hover:shadow-xl'
                      : 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg hover:shadow-xl'
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-12">
          <p className="text-gray-600">
            <span className="font-medium">Enterprise solutions available.</span>{' '}
            Contact our team for custom pricing and features.
          </p>
        </div>
      </div>
    </section>
  );
};

export default Pricing;