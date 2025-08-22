import React from 'react';
import { 
  LayoutDashboard, 
  Users, 
  FolderOpen, 
  BarChart3, 
  DollarSign, 
  Settings,
  X,
  TrendingUp
} from 'lucide-react';

interface SidebarProps {
  currentPage: string;
  setCurrentPage: (page: string) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

const navigation = [
  { name: 'Dashboard', page: 'dashboard', icon: LayoutDashboard },
  { name: 'Users', page: 'users', icon: Users },
  { name: 'Projects', page: 'projects', icon: FolderOpen },
  { name: 'Analytics', page: 'analytics', icon: BarChart3 },
  { name: 'Revenue', page: 'revenue', icon: DollarSign },
  { name: 'Settings', page: 'settings', icon: Settings },
];

const Sidebar: React.FC<SidebarProps> = ({ currentPage, setCurrentPage, isOpen, setIsOpen }) => {
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-gray-600 bg-opacity-75 z-20 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed top-0 left-0 z-30 w-64 h-full bg-gray-900 transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-700">
          <div className="flex items-center">
            <TrendingUp className="w-8 h-8 text-blue-400" />
            <span className="ml-2 text-xl font-bold text-white">R&D Admin</span>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="lg:hidden text-gray-400 hover:text-white"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <nav className="mt-8">
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.page}
                onClick={() => {
                  setCurrentPage(item.page);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center px-4 py-3 text-left text-sm font-medium transition-colors duration-200 ${
                  currentPage === item.page
                    ? 'bg-blue-600 text-white border-r-4 border-blue-400'
                    : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                }`}
              >
                <Icon className="w-5 h-5 mr-3" />
                {item.name}
              </button>
            );
          })}
        </nav>
      </div>
    </>
  );
};

export default Sidebar;