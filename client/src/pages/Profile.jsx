import React from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Shield, ShieldCheck, Sun, Moon, Info, KeyRound } from 'lucide-react';

const Profile = () => {
  const { user, darkMode, toggleDarkMode } = useAuth();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Account Profile</h1>
        <p className="text-xs text-gray-500 dark:text-slate-400">
          Review your account profile settings and personalization preferences.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Left Column: Avatar & Quick Stats */}
        <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800/60 rounded-3xl p-6 shadow-sm flex flex-col items-center text-center">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-primary-500 to-indigo-500 flex items-center justify-center text-white font-extrabold text-3xl shadow-lg shadow-primary-500/20 mb-4">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          
          <h3 className="font-bold text-gray-900 dark:text-white text-lg">
            {user?.name}
          </h3>
          
          <span className="text-xs text-gray-500 dark:text-slate-400 mt-1">
            {user?.email}
          </span>

          <div className="mt-4 flex items-center gap-1">
            {user?.role === 'admin' ? (
              <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-950/30 px-2 py-0.5 rounded-md border border-amber-200/50 dark:border-amber-900/30">
                <ShieldCheck className="w-3.5 h-3.5" /> Workspace Manager
              </span>
            ) : (
              <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-primary-600 bg-primary-50 dark:text-primary-400 dark:bg-primary-950/30 px-2 py-0.5 rounded-md border border-primary-200/50 dark:border-primary-900/30">
                <User className="w-3.5 h-3.5" /> Collaborator
              </span>
            )}
          </div>
        </div>

        {/* Right Column: Detailed info & Personalization */}
        <div className="md:col-span-2 space-y-6">
          
          {/* Card: Account details */}
          <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800/60 rounded-3xl p-6 shadow-sm">
            <h3 className="font-bold text-sm text-gray-900 dark:text-white uppercase tracking-wider border-b border-gray-100 dark:border-slate-800 pb-3 mb-4">
              Profile details
            </h3>

            <div className="space-y-4">
              {/* Full Name */}
              <div className="flex items-center gap-4">
                <div className="bg-gray-50 dark:bg-slate-950 p-2 rounded-xl text-gray-400 dark:text-slate-500">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <span className="block text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-wider">Full Name</span>
                  <span className="text-sm font-semibold text-gray-800 dark:text-slate-200">{user?.name}</span>
                </div>
              </div>

              {/* Email */}
              <div className="flex items-center gap-4">
                <div className="bg-gray-50 dark:bg-slate-950 p-2 rounded-xl text-gray-400 dark:text-slate-500">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <span className="block text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-wider">Email Address</span>
                  <span className="text-sm font-semibold text-gray-800 dark:text-slate-200">{user?.email}</span>
                </div>
              </div>

              {/* Authorization Role */}
              <div className="flex items-center gap-4">
                <div className="bg-gray-50 dark:bg-slate-950 p-2 rounded-xl text-gray-400 dark:text-slate-500">
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <span className="block text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-wider">Security Access Level</span>
                  <span className="text-sm font-semibold text-gray-800 dark:text-slate-200 capitalize">{user?.role} Mode</span>
                </div>
              </div>
            </div>
          </div>

          {/* Card: Theme settings */}
          <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800/60 rounded-3xl p-6 shadow-sm">
            <h3 className="font-bold text-sm text-gray-900 dark:text-white uppercase tracking-wider border-b border-gray-100 dark:border-slate-800 pb-3 mb-4">
              Personalization
            </h3>

            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="bg-gray-50 dark:bg-slate-950 p-2 rounded-xl text-gray-400 dark:text-slate-500">
                  {darkMode ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                </div>
                <div>
                  <span className="block text-sm font-bold text-gray-850 dark:text-white">Dark Theme Mode</span>
                  <span className="text-[11px] text-gray-400 dark:text-slate-400 mt-0.5">Toggle overall workspace appearance colors</span>
                </div>
              </div>

              {/* Toggle switch */}
              <button
                onClick={toggleDarkMode}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  darkMode ? 'bg-primary-500' : 'bg-gray-200 dark:bg-slate-800'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                    darkMode ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Security details info */}
          <div className="bg-amber-50/50 dark:bg-amber-950/10 border border-amber-250 dark:border-amber-900/30 rounded-3xl p-6 flex gap-4">
            <Info className="w-6 h-6 text-amber-550 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-sm text-amber-800 dark:text-amber-400">Security Credentials Notice</h4>
              <p className="text-xs text-amber-700/80 dark:text-amber-400/80 mt-1 leading-relaxed">
                To update password keys, change email handles, or adjust organization configurations, contact the system administrator dashboard. Password recovery uses hashed values inside the MongoDB server.
              </p>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};

export default Profile;
