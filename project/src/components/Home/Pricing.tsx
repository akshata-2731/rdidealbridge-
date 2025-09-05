import React from 'react';
import { Link } from 'react-router-dom';
import { Check, Star } from 'lucide-react';

const Pricing: React.FC = () => {
  const plans = [
    {
      name: 'Entrepreneur',
      price: '₹2360/-',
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
      price: '₹11,800/-',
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
    <section className="relative py-24 bg-gradient-to-b from-gray-50 to-white overflow-hidden">
      {/* Background Decorations */}
      <div className="absolute -top-20 -right-20 w-96 h-96 bg-blue-100 rounded-full mix-blend-multiply blur-3xl opacity-30"></div>
      <div className="absolute -bottom-20 -left-20 w-96 h-96 bg-green-100 rounded-full mix-blend-multiply blur-3xl opacity-30"></div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-20">
          <h2 className="text-4xl lg:text-5xl font-extrabold text-gray-900 mb-6">
            Simple, <span className="text-blue-600">Transparent Pricing</span>
          </h2>
          <p className="text-lg lg:text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Choose the plan that fits your role in the innovation ecosystem. 
            No hidden fees, no complicated tiers.
          </p>
        </div>

        {/* Pricing Plans */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 max-w-5xl mx-auto">
          {plans.map((plan, index) => (
 <div
  key={index}
  className={`relative bg-white rounded-3xl shadow-md hover:shadow-2xl transition-all duration-300 overflow-visible border ${
    plan.popular
      ? 'border border-green-500 scale-105'
      : 'border-gray-200 hover:scale-102'
  }`}
>
  {/* Badge */}
  {plan.popular && (
    <div className="absolute -top-5 left-1/2 transform -translate-x-1/2">
      <div className="bg-green-500 text-white px-4 py-1 rounded-full text-sm font-medium flex items-center space-x-1 shadow-md">
        <Star className="w-4 h-4" />
        <span>Most Popular</span>
      </div>
    </div>
  )}


              <div className="p-8 lg:p-10">
                {/* Header */}
                <div className="text-center mb-10">
                  <h3 className="text-2xl font-bold text-gray-900 mb-3">{plan.name}</h3>
                  <p className="text-gray-600 mb-6">{plan.description}</p>
                  
                  <div className="mb-6">
                    <span className="text-5xl font-extrabold text-gray-900">{plan.price}</span>
                    <span className="text-gray-500 ml-2 text-lg">/{plan.period}</span>
                  </div>
                </div>

                {/* Features */}
                <ul className="space-y-4 mb-10">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start">
                      <div
                        className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center mr-3 mt-0.5 ${
                          plan.color === 'blue' ? 'bg-blue-100' : 'bg-green-100'
                        }`}
                      >
                        <Check
                          className={`w-4 h-4 ${
                            plan.color === 'blue' ? 'text-blue-600' : 'text-green-600'
                          }`}
                        />
                      </div>
                      <span className="text-gray-700 leading-relaxed">{feature}</span>
                    </li>
                  ))}
                </ul>

                {/* CTA */}
                <Link
                  to="/register"
                  className={`block w-full text-center py-4 px-6 rounded-xl font-semibold transition-all duration-200 ${
                    plan.popular
                      ? 'bg-gradient-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-700 shadow-lg hover:shadow-xl'
                      : 'bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:from-blue-600 hover:to-blue-700 shadow-lg hover:shadow-xl'
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Footer Note */}
        <div className="text-center mt-14">
          <p className="text-gray-600">
            <span className="font-medium">Enterprise solutions available.</span>{' '}
            Contact our team for <span className="text-blue-600 font-medium">custom pricing</span> and features.
          </p>
        </div>
      </div>
    </section>
  );
};

export default Pricing;
