import React from 'react';

const ChartCard: React.FC = () => {
  const monthlyData = [
    { month: 'Jan', entrepreneurs: 45, investors: 23 },
    { month: 'Feb', entrepreneurs: 52, investors: 31 },
    { month: 'Mar', entrepreneurs: 61, investors: 28 },
    { month: 'Apr', entrepreneurs: 78, investors: 45 },
    { month: 'May', entrepreneurs: 85, investors: 52 },
    { month: 'Jun', entrepreneurs: 92, investors: 48 },
  ];

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">User Registration Trends</h3>
      <div className="space-y-4">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
            <span>Entrepreneurs</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
            <span>Investors</span>
          </div>
        </div>
        
        {/* Simple bar chart representation */}
        <div className="space-y-3">
          {monthlyData.map((data, index) => (
            <div key={index} className="flex items-center space-x-4">
              <div className="w-8 text-sm text-gray-600">{data.month}</div>
              <div className="flex-1 flex space-x-1">
                <div
                  className="bg-blue-500 h-6 rounded"
                  style={{ width: `${(data.entrepreneurs / 100) * 100}%` }}
                ></div>
                <div
                  className="bg-emerald-500 h-6 rounded"
                  style={{ width: `${(data.investors / 100) * 80}%` }}
                ></div>
              </div>
              <div className="text-sm text-gray-600 w-16">{data.entrepreneurs + data.investors}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ChartCard;