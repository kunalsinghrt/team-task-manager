import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import taskService from '../services/taskService';
import Spinner from '../components/Spinner';
import { 
  FolderKanban, 
  CheckSquare, 
  Clock, 
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  Activity
} from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const { user, showToast } = useAuth();
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const data = await taskService.getDashboardMetrics();
        setMetrics(data);
      } catch (error) {
        console.error(error);
        showToast('Failed to load dashboard metrics', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchMetrics();
  }, []);

  if (loading) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  // Format date helper
  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Completed':
        return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400';
      case 'In Progress':
        return 'bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400';
      case 'Pending':
      default:
        return 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/20 dark:text-indigo-400';
    }
  };

  const completionRate = metrics?.totalTasks > 0 
    ? Math.round((metrics.completedTasks / metrics.totalTasks) * 100) 
    : 0;

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      
      {/* Welcome banner */}
      <div className="bg-gradient-to-r from-primary-600 to-indigo-600 dark:from-primary-750 dark:to-indigo-800 rounded-3xl p-6 md:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 bottom-0 top-0 w-1/3 opacity-10 pointer-events-none hidden md:block">
          <svg className="w-full h-full text-white" fill="currentColor" viewBox="0 0 100 100" preserveAspectRatio="none">
            <polygon points="50,0 100,0 100,100 0,100" />
          </svg>
        </div>
        <div className="relative z-10 space-y-2 max-w-2xl">
          <span className="bg-white/20 text-white text-[10px] font-bold tracking-widest uppercase px-2.5 py-1 rounded-full border border-white/10">
            Workspace Overview
          </span>
          <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight">
            Hello, {user?.name}!
          </h1>
          <p className="text-white/85 text-sm md:text-base font-medium leading-relaxed">
            {user?.role === 'admin' 
              ? 'Manage projects, assign goals, and keep track of your team\'s productivity from your cockpit.'
              : 'Here are your current assignments. Update their progress to keep the team synced!'}
          </p>
        </div>
      </div>

      {/* Grid of stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
        
        {/* Total Projects */}
        <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800/60 rounded-2xl p-5 shadow-sm hover:shadow-md hover:scale-[1.01] transition-all duration-300">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider">Projects</span>
            <div className="bg-primary-50 dark:bg-primary-950/40 p-2 rounded-xl text-primary-500 dark:text-primary-400">
              <FolderKanban className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-extrabold text-gray-900 dark:text-white">{metrics?.totalProjects}</span>
            <div className="flex items-center gap-1 text-[10px] text-gray-400 mt-1 font-medium">
              <span>Active in database</span>
            </div>
          </div>
        </div>

        {/* Total Tasks */}
        <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800/60 rounded-2xl p-5 shadow-sm hover:shadow-md hover:scale-[1.01] transition-all duration-300">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider">Total Tasks</span>
            <div className="bg-indigo-50 dark:bg-indigo-950/40 p-2 rounded-xl text-indigo-500 dark:text-indigo-400">
              <CheckSquare className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-extrabold text-gray-900 dark:text-white">{metrics?.totalTasks}</span>
            <div className="flex items-center gap-1 text-[10px] text-gray-400 mt-1 font-medium">
              <span>Tasks registered</span>
            </div>
          </div>
        </div>

        {/* Pending Tasks */}
        <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800/60 rounded-2xl p-5 shadow-sm hover:shadow-md hover:scale-[1.01] transition-all duration-300">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider">Pending</span>
            <div className="bg-gray-100 dark:bg-slate-800/50 p-2 rounded-xl text-gray-500 dark:text-slate-400">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-extrabold text-gray-900 dark:text-white">{metrics?.pendingTasks}</span>
            <div className="flex items-center gap-1 text-[10px] text-gray-400 mt-1 font-medium">
              <span>Waiting to start</span>
            </div>
          </div>
        </div>

        {/* In Progress Tasks */}
        <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800/60 rounded-2xl p-5 shadow-sm hover:shadow-md hover:scale-[1.01] transition-all duration-300">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider">In Progress</span>
            <div className="bg-amber-50 dark:bg-amber-950/40 p-2 rounded-xl text-amber-500 dark:text-amber-400">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-extrabold text-gray-900 dark:text-white">{metrics?.inProgressTasks}</span>
            <div className="flex items-center gap-1 text-[10px] text-gray-400 mt-1 font-medium">
              <span>Under active work</span>
            </div>
          </div>
        </div>

        {/* Overdue Tasks */}
        <div className={`border rounded-2xl p-5 shadow-sm hover:shadow-md hover:scale-[1.01] transition-all duration-300 ${
          metrics?.overdueTasks > 0 
            ? 'bg-rose-50/50 dark:bg-rose-955/10 border-rose-250 dark:border-rose-900/40' 
            : 'bg-white dark:bg-slate-900 border-gray-150 dark:border-slate-800/60'
        }`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider">Overdue</span>
            <div className={`p-2 rounded-xl ${metrics?.overdueTasks > 0 ? 'bg-rose-100 dark:bg-rose-900/30 text-rose-650 dark:text-rose-400' : 'bg-rose-50 dark:bg-rose-950/20 text-rose-500'}`}>
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className={`text-3xl font-extrabold ${metrics?.overdueTasks > 0 ? 'text-rose-600 dark:text-rose-455' : 'text-gray-900 dark:text-white'}`}>{metrics?.overdueTasks}</span>
            <div className="flex items-center gap-1 text-[10px] text-gray-400 mt-1 font-medium">
              <span>Missed due dates</span>
            </div>
          </div>
        </div>
      </div>

      {/* Completion rates & recent logs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left: Completion Tracker Chart/Visual */}
        <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800/60 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-1">Completion Progress</h3>
            <p className="text-xs text-gray-500 dark:text-slate-400">Ratio of tasks solved in workspace</p>
          </div>

          {/* Radial visual bar representation */}
          <div className="flex flex-col items-center justify-center my-6 space-y-4">
            <div className="relative flex items-center justify-center">
              <svg className="w-36 h-36">
                <circle
                  className="text-gray-100 dark:text-slate-800"
                  strokeWidth="10"
                  stroke="currentColor"
                  fill="transparent"
                  r="58"
                  cx="72"
                  cy="72"
                />
                <circle
                  className="text-primary-500 dark:text-primary-400 transition-all duration-1000 ease-out"
                  strokeWidth="10"
                  strokeDasharray={364.4}
                  strokeDashoffset={364.4 - (364.4 * completionRate) / 100}
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="transparent"
                  r="58"
                  cx="72"
                  cy="72"
                  transform="rotate(-90 72 72)"
                />
              </svg>
              <div className="absolute flex flex-col items-center justify-center">
                <span className="text-3xl font-extrabold text-gray-900 dark:text-white">{completionRate}%</span>
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mt-0.5">Finished</span>
              </div>
            </div>
          </div>

          {/* Bottom quick details */}
          <div className="border-t border-gray-100 dark:border-slate-800/80 pt-4 flex justify-around text-center text-xs">
            <div>
              <span className="block font-bold text-emerald-600 dark:text-emerald-400 text-sm">{metrics?.completedTasks}</span>
              <span className="text-gray-450 dark:text-slate-400">Completed</span>
            </div>
            <div className="border-r border-gray-100 dark:border-slate-800/80" />
            <div>
              <span className="block font-bold text-primary-500 dark:text-primary-400 text-sm">
                {(metrics?.inProgressTasks || 0) + (metrics?.pendingTasks || 0)}
              </span>
              <span className="text-gray-455 dark:text-slate-400">Remaining</span>
            </div>
          </div>
        </div>

        {/* Right: Recent Tasks activity log */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800/60 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-bold text-lg text-gray-900 dark:text-white flex items-center gap-2">
                <Activity className="w-5 h-5 text-primary-500" />
                Recent Task Board Activity
              </h3>
              <p className="text-xs text-gray-500 dark:text-slate-400">Latest updates to tasks</p>
            </div>
            <Link
              to="/tasks"
              className="text-xs font-semibold text-primary-500 hover:text-primary-650 flex items-center gap-1 group/btn"
            >
              Go to Tasks
              <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-0.5 transition-transform" />
            </Link>
          </div>

          <div className="space-y-4">
            {metrics?.recentTasks && metrics.recentTasks.length > 0 ? (
              metrics.recentTasks.map((task) => (
                <div 
                  key={task._id} 
                  className="flex items-center justify-between gap-4 p-4 border border-gray-100 dark:border-slate-800/60 hover:bg-gray-50 dark:hover:bg-slate-850/40 rounded-2xl transition-all duration-200"
                >
                  <div className="min-w-0 flex-1">
                    <h4 className="font-semibold text-gray-900 dark:text-white text-sm truncate">
                      {task.title}
                    </h4>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-[11px] text-gray-400 dark:text-slate-400">
                      <span className="font-medium text-gray-500 dark:text-slate-300">
                        Proj: {task.project?.name}
                      </span>
                      <span className="hidden md:inline">•</span>
                      <span>Assigned to: {task.assignedTo?.name}</span>
                      <span className="hidden md:inline">•</span>
                      <span>Due {formatDate(task.dueDate)}</span>
                    </div>
                  </div>
                  
                  {/* Status Indicator */}
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border shrink-0 capitalize ${getStatusBadge(task.status)} border-current/10`}>
                    {task.status}
                  </span>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <p className="text-sm text-gray-400 dark:text-slate-500 font-medium">No recent activities</p>
                <p className="text-xs text-gray-450 dark:text-slate-650 mt-1">Activities appear as goals are loaded.</p>
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};

export default Dashboard;
