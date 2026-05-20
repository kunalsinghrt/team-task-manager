import React from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Menu, Sun, Moon } from 'lucide-react';

const Navbar = ({ onMenuClick }) => {
  const { darkMode, toggleDarkMode, user } = useAuth();
  const location = useLocation();

  // Get Page Title from pathname
  const getPageTitle = () => {
    switch (location.pathname) {
      case '/':
        return 'Dashboard';
      case '/projects':
        return 'Projects';
      case '/tasks':
        return 'Tasks';
      case '/profile':
        return 'My Profile';
      default:
        return 'TeamFlow';
    }
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-16 px-4 md:px-8 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md border-b border-gray-100 dark:border-slate-800 transition-colors duration-200">
      
      {/* Left side: Hamburger (mobile) & Page Title */}
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>
        
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">
          {getPageTitle()}
        </h2>
      </div>

      {/* Right side: Dark Mode Toggle & Quick Profile info */}
      <div className="flex items-center gap-4">
        {/* Dark Mode Switcher */}
        <button
          onClick={toggleDarkMode}
          className="p-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
          aria-label="Toggle theme"
        >
          {darkMode ? (
            <Sun className="w-5 h-5 text-amber-500" />
          ) : (
            <Moon className="w-5 h-5 text-slate-500" />
          )}
        </button>

        {/* Separator line */}
        <div className="h-6 w-px bg-gray-200 dark:bg-slate-800" />

        {/* User Card */}
        <div className="flex items-center gap-2.5">
          <div className="hidden md:block text-right">
            <span className="block text-sm font-semibold text-gray-900 dark:text-white leading-4">
              {user?.name}
            </span>
            <span className="text-[10px] text-gray-500 dark:text-gray-400 capitalize">
              {user?.role} Mode
            </span>
          </div>
          <div className="w-9.5 h-9.5 rounded-lg bg-primary-100 dark:bg-primary-950/40 text-primary-600 dark:text-primary-400 flex items-center justify-center font-bold text-sm">
            {user?.name?.slice(0, 2).toUpperCase()}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
