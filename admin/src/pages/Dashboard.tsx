import React from 'react';
import { Users, FolderOpen, DollarSign, TrendingUp, AlertCircle, CheckCircle } from 'lucide-react';
import StatCard from '../components/StatCard';
import ChartCard from '../components/ChartCard';

const Dashboard: React.FC = () => {
  const stats = [
    { title: 'Total Users', value: '2,847', change: '+12%', icon: Users, color: 'blue' },
    { title: 'Active Projects', value: '1,234', change: '+8%', icon: FolderOpen, color: 'emerald' },
    { title: 'Monthly Revenue', value: '₹8,45,000', change: '+24%', icon: DollarSign, color: 'amber' },
    { title: 'Success Rate', value: '67%', change: '+5%', icon: TrendingUp, color: 'purple' },
  ];

  const recentActivities = [
    { type: 'user', message: 'New entrepreneur registered: Priya Sharma', time: '2 minutes ago', status: 'success' },
    { type: 'project', message: 'Project "AI Health Monitor" submitted for review', time: '15 minutes ago', status: 'pending' },
    { type: 'payment', message: 'Investment of ₹50,000 completed', time: '1 hour ago', status: 'success' },
    { type: 'user', message: 'Investor account verification pending', time: '2 hours ago', status: 'warning' },
    { type: 'project', message: 'Project "EduTech Platform" approved', time: '4 hours ago', status: 'success' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <div className="text-sm text-gray-500">
          Last updated: {new Date().toLocaleString()}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <StatCard key={index} {...stat} />
        ))}
      </div>

      {/* Charts and Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard />
        
        {/* Recent Activities */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activities</h3>
          <div className="space-y-4">
            {recentActivities.map((activity, index) => (
              <div key={index} className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50">
                <div className={`p-1 rounded-full ${
                  activity.status === 'success' ? 'bg-green-100' :
                  activity.status === 'warning' ? 'bg-yellow-100' : 'bg-blue-100'
                }`}>
                  {activity.status === 'success' ? (
                    <CheckCircle className="w-4 h-4 text-green-600" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-yellow-600" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-900">{activity.message}</p>
                  <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-colors">
            <Users className="w-8 h-8 text-blue-600 mx-auto mb-2" />
            <p className="text-sm font-medium text-gray-900">Verify Users</p>
            <p className="text-xs text-gray-500">5 pending approvals</p>
          </button>
          <button className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-emerald-400 hover:bg-emerald-50 transition-colors">
            <FolderOpen className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
            <p className="text-sm font-medium text-gray-900">Review Projects</p>
            <p className="text-xs text-gray-500">12 awaiting review</p>
          </button>
          <button className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-purple-400 hover:bg-purple-50 transition-colors">
            <TrendingUp className="w-8 h-8 text-purple-600 mx-auto mb-2" />
            <p className="text-sm font-medium text-gray-900">Generate Report</p>
            <p className="text-xs text-gray-500">Monthly analytics</p>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;