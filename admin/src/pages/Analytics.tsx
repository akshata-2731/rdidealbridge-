import React from 'react';
import { TrendingUp, Users, DollarSign, Activity } from 'lucide-react';

const Analytics: React.FC = () => {
  const metrics = [
    { title: 'User Growth Rate', value: '12.5%', trend: '+2.3%', icon: TrendingUp },
    { title: 'Active Users', value: '2,847', trend: '+156', icon: Users },
    { title: 'Revenue Growth', value: '24.8%', trend: '+4.2%', icon: DollarSign },
    { title: 'Platform Engagement', value: '78%', trend: '+5%', icon: Activity },
  ];

  const industryData = [
    { industry: 'Technology', projects: 45, funding: '₹2.1Cr', percentage: 35 },
    { industry: 'Health', projects: 32, funding: '₹1.8Cr', percentage: 25 },
    { industry: 'Education', projects: 28, funding: '₹1.2Cr', percentage: 22 },
    { industry: 'Agriculture', projects: 15, funding: '₹0.8Cr', percentage: 12 },
    { industry: 'Energy', projects: 8, funding: '₹0.6Cr', percentage: 6 },
  ];

  const monthlyMetrics = [
    { month: 'Jan', users: 180, projects: 45, revenue: 520000 },
    { month: 'Feb', users: 220, projects: 52, revenue: 630000 },
    { month: 'Mar', users: 280, projects: 61, revenue: 720000 },
    { month: 'Apr', users: 350, projects: 78, revenue: 845000 },
    { month: 'May', users: 420, projects: 85, revenue: 920000 },
    { month: 'Jun', users: 480, projects: 92, revenue: 1050000 },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
        <div className="flex space-x-3">
          <select className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
            <option>Last 6 months</option>
            <option>Last year</option>
            <option>All time</option>
          </select>
          <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
            Export Report
          </button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((metric, index) => {
          const Icon = metric.icon;
          return (
            <div key={index} className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{metric.title}</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{metric.value}</p>
                  <p className="text-sm text-green-600 mt-1">{metric.trend} from last period</p>
                </div>
                <div className="p-3 rounded-full bg-blue-100">
                  <Icon className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Trends */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Monthly Trends</h3>
          <div className="space-y-4">
            {monthlyMetrics.map((data, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="text-sm font-medium text-gray-600 w-12">{data.month}</div>
                <div className="flex-1 mx-4">
                  <div className="flex items-center space-x-2 text-xs text-gray-600 mb-1">
                    <span>Users: {data.users}</span>
                    <span>Projects: {data.projects}</span>
                    <span>Revenue: ₹{(data.revenue / 100000).toFixed(1)}L</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${(data.users / 500) * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Industry Distribution */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Industry Distribution</h3>
          <div className="space-y-4">
            {industryData.map((industry, index) => (
              <div key={index} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-gray-900">{industry.industry}</span>
                  <span className="text-gray-500">{industry.projects} projects</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${industry.percentage}%` }}
                  ></div>
                </div>
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>{industry.percentage}% of total</span>
                  <span>Funding: {industry.funding}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Detailed Analytics */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Platform Performance</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600 mb-2">67%</div>
            <div className="text-sm text-gray-600">Project Success Rate</div>
            <div className="text-xs text-green-600 mt-1">+5% from last quarter</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-emerald-600 mb-2">₹4.2Cr</div>
            <div className="text-sm text-gray-600">Total Funding Raised</div>
            <div className="text-xs text-green-600 mt-1">+18% from last quarter</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600 mb-2">85%</div>
            <div className="text-sm text-gray-600">User Satisfaction</div>
            <div className="text-xs text-green-600 mt-1">+3% from last quarter</div>
          </div>
        </div>
      </div>

      {/* Top Performers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Entrepreneurs</h3>
          <div className="space-y-3">
            {[
              { name: 'Priya Sharma', projects: 3, funding: '₹25L', success: '100%' },
              { name: 'Raj Patel', projects: 2, funding: '₹35L', success: '100%' },
              { name: 'Anita Kumar', projects: 4, funding: '₹18L', success: '75%' },
            ].map((entrepreneur, index) => (
              <div key={index} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50">
                <div>
                  <div className="font-medium text-gray-900">{entrepreneur.name}</div>
                  <div className="text-sm text-gray-500">{entrepreneur.projects} projects</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium text-gray-900">{entrepreneur.funding}</div>
                  <div className="text-xs text-green-600">{entrepreneur.success} success rate</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Active Investors</h3>
          <div className="space-y-3">
            {[
              { name: 'Vikash Singh', investments: 12, amount: '₹1.2Cr', returns: '18%' },
              { name: 'Meera Reddy', investments: 8, amount: '₹85L', returns: '22%' },
              { name: 'Arjun Gupta', investments: 15, amount: '₹1.8Cr', returns: '15%' },
            ].map((investor, index) => (
              <div key={index} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50">
                <div>
                  <div className="font-medium text-gray-900">{investor.name}</div>
                  <div className="text-sm text-gray-500">{investor.investments} investments</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium text-gray-900">{investor.amount}</div>
                  <div className="text-xs text-blue-600">{investor.returns} avg returns</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;