import React from 'react';
import { DollarSign, TrendingUp, CreditCard, Users } from 'lucide-react';

const Revenue: React.FC = () => {
  const revenueStats = [
    { title: 'Monthly Revenue', value: '₹8,45,000', change: '+24%', icon: DollarSign, color: 'green' },
    { title: 'Annual Revenue', value: '₹92,15,000', change: '+18%', icon: TrendingUp, color: 'blue' },
    { title: 'Transaction Volume', value: '₹4.2Cr', change: '+32%', icon: CreditCard, color: 'purple' },
    { title: 'Paying Users', value: '2,847', change: '+15%', icon: Users, color: 'emerald' },
  ];

  const revenueBreakdown = [
    { source: 'Entrepreneur Subscriptions', amount: 580000, percentage: 69, count: 290 },
    { source: 'Investor Subscriptions', amount: 265000, percentage: 31, count: 53 },
  ];

  const monthlyRevenue = [
    { month: 'Jan', entrepreneurs: 380000, investors: 140000, total: 520000 },
    { month: 'Feb', entrepreneurs: 420000, investors: 210000, total: 630000 },
    { month: 'Mar', entrepreneurs: 480000, investors: 240000, total: 720000 },
    { month: 'Apr', entrepreneurs: 520000, investors: 325000, total: 845000 },
    { month: 'May', entrepreneurs: 580000, investors: 340000, total: 920000 },
    { month: 'Jun', entrepreneurs: 580000, investors: 265000, total: 845000 },
  ];

  const upcomingRenewals = [
    { user: 'Priya Sharma', type: 'Entrepreneur', amount: 2000, date: '2024-04-15', status: 'due' },
    { user: 'Raj Patel', type: 'Investor', amount: 5000, date: '2024-04-18', status: 'overdue' },
    { user: 'Anita Kumar', type: 'Entrepreneur', amount: 2000, date: '2024-04-20', status: 'due' },
    { user: 'Vikash Singh', type: 'Investor', amount: 5000, date: '2024-04-22', status: 'upcoming' },
  ];

  const getColorClasses = (color: string) => {
    const colors = {
      green: 'bg-green-100 text-green-600',
      blue: 'bg-blue-100 text-blue-600',
      purple: 'bg-purple-100 text-purple-600',
      emerald: 'bg-emerald-100 text-emerald-600',
    };
    return colors[color as keyof typeof colors];
  };

  const getStatusBadge = (status: string) => {
    const badges = {
      due: 'bg-yellow-100 text-yellow-800',
      overdue: 'bg-red-100 text-red-800',
      upcoming: 'bg-blue-100 text-blue-800',
    };
    return badges[status as keyof typeof badges];
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Revenue Management</h1>
        <div className="flex space-x-3">
          <button className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">
            Generate Invoice
          </button>
          <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
            Export Report
          </button>
        </div>
      </div>

      {/* Revenue Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {revenueStats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
                  <p className="text-sm text-green-600 mt-1">{stat.change} from last month</p>
                </div>
                <div className={`p-3 rounded-full ${getColorClasses(stat.color)}`}>
                  <Icon className="w-6 h-6" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Revenue Breakdown and Monthly Trends */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Breakdown */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Revenue Breakdown</h3>
          <div className="space-y-4">
            {revenueBreakdown.map((item, index) => (
              <div key={index} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-900">{item.source}</span>
                  <span className="text-sm text-gray-600">₹{(item.amount / 1000).toFixed(0)}K</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div 
                    className="bg-gradient-to-r from-blue-500 to-blue-600 h-3 rounded-full"
                    style={{ width: `${item.percentage}%` }}
                  ></div>
                </div>
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>{item.percentage}% of total revenue</span>
                  <span>{item.count} active subscriptions</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Monthly Revenue Trends */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Monthly Revenue Trends</h3>
          <div className="space-y-4">
            {monthlyRevenue.map((data, index) => (
              <div key={index} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-gray-900">{data.month}</span>
                  <span className="text-gray-600">₹{(data.total / 100000).toFixed(1)}L</span>
                </div>
                <div className="flex space-x-1">
                  <div 
                    className="bg-blue-500 h-3 rounded"
                    style={{ width: `${(data.entrepreneurs / data.total) * 100}%` }}
                  ></div>
                  <div 
                    className="bg-purple-500 h-3 rounded"
                    style={{ width: `${(data.investors / data.total) * 100}%` }}
                  ></div>
                </div>
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>Entrepreneurs: ₹{(data.entrepreneurs / 1000).toFixed(0)}K</span>
                  <span>Investors: ₹{(data.investors / 1000).toFixed(0)}K</span>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-center space-x-4 text-xs">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-blue-500 rounded"></div>
              <span>Entrepreneurs</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-purple-500 rounded"></div>
              <span>Investors</span>
            </div>
          </div>
        </div>
      </div>

      {/* Upcoming Renewals */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Upcoming Renewals & Payments</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Due Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Action</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {upcomingRenewals.map((renewal, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {renewal.user}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {renewal.type}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    ₹{renewal.amount.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {renewal.date}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusBadge(renewal.status)}`}>
                      {renewal.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button className="text-blue-600 hover:text-blue-900 mr-3">
                      Send Reminder
                    </button>
                    {renewal.status === 'overdue' && (
                      <button className="text-red-600 hover:text-red-900">
                        Suspend
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Financial Summary */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Financial Summary</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center p-4 rounded-lg bg-green-50">
            <div className="text-2xl font-bold text-green-600 mb-2">₹92,15,000</div>
            <div className="text-sm text-gray-600">Annual Revenue (YTD)</div>
            <div className="text-xs text-green-600 mt-1">Target: ₹1,20,00,000</div>
          </div>
          <div className="text-center p-4 rounded-lg bg-blue-50">
            <div className="text-2xl font-bold text-blue-600 mb-2">76.8%</div>
            <div className="text-sm text-gray-600">Collection Rate</div>
            <div className="text-xs text-blue-600 mt-1">Industry avg: 72%</div>
          </div>
          <div className="text-center p-4 rounded-lg bg-purple-50">
            <div className="text-2xl font-bold text-purple-600 mb-2">₹15,600</div>
            <div className="text-sm text-gray-600">Avg Revenue Per User</div>
            <div className="text-xs text-purple-600 mt-1">+12% from last quarter</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Revenue;