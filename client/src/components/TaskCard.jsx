import React from 'react';
import { Calendar, User, Edit2, Trash2, Tag } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const TaskCard = ({ task, onEdit, onDelete }) => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  // Format date helper
  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  // Drag handlers
  const handleDragStart = (e) => {
    e.dataTransfer.setData('text/plain', task._id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const getPriorityColor = (prio) => {
    switch (prio) {
      case 'High':
        return 'bg-rose-50 text-rose-700 border-rose-100 dark:bg-rose-950/30 dark:text-rose-400 dark:border-rose-900/30';
      case 'Medium':
        return 'bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-900/30';
      case 'Low':
      default:
        return 'bg-slate-50 text-slate-700 border-slate-100 dark:bg-slate-900/40 dark:text-slate-400 dark:border-slate-800/40';
    }
  };

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800/60 rounded-2xl p-5 shadow-sm hover:shadow-md dark:hover:shadow-black/20 hover:-translate-y-0.5 transition-all duration-300 cursor-grab active:cursor-grabbing group"
    >
      {/* Card Header: Project Name & Priority Badge */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary-600 bg-primary-50 dark:text-primary-400 dark:bg-primary-950/30 px-2 py-0.5 rounded-md border border-primary-200/20 dark:border-primary-900/20 max-w-[120px] truncate">
          <Tag className="w-3 h-3" />
          {task.project?.name || 'No Project'}
        </span>

        <span className={`text-[11px] font-bold px-2 py-0.5 border rounded-md uppercase tracking-wider ${getPriorityColor(task.priority)}`}>
          {task.priority}
        </span>
      </div>

      {/* Task Details */}
      <h4 className="font-bold text-gray-900 dark:text-white mb-1.5 group-hover:text-primary-500 dark:group-hover:text-primary-400 transition-colors leading-snug">
        {task.title}
      </h4>
      <p className="text-xs text-gray-500 dark:text-slate-400 line-clamp-2 mb-4 leading-relaxed">
        {task.description || 'No description provided.'}
      </p>

      {/* Assignee & Due Date Metadata */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-gray-100 dark:border-slate-800/80 text-[11px] text-gray-500 dark:text-slate-400">
        
        {/* Assignee */}
        <div className="flex items-center gap-1.5 min-w-0">
          <div className="w-5 h-5 rounded-full bg-indigo-100 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-[9px] shrink-0">
            {task.assignedTo?.name?.charAt(0).toUpperCase()}
          </div>
          <span className="truncate font-medium">
            {task.assignedTo?.name || 'Unassigned'}
          </span>
        </div>

        {/* Due Date */}
        <div className="flex items-center gap-1 font-medium shrink-0">
          <Calendar className="w-3.5 h-3.5 text-gray-400" />
          <span className={new Date(task.dueDate) < new Date() && task.status !== 'Completed' ? 'text-rose-500 font-semibold' : ''}>
            {formatDate(task.dueDate)}
          </span>
        </div>
      </div>

      {/* Actions (visible to Admins on Hover) */}
      {isAdmin && (
        <div className="flex justify-end gap-2 mt-4 pt-3 border-t border-gray-100 dark:border-slate-800/80 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <button
            onClick={() => onEdit(task)}
            className="p-1.5 text-gray-500 hover:text-primary-500 dark:text-slate-400 dark:hover:text-primary-400 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
            title="Edit Task"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onDelete(task._id)}
            className="p-1.5 text-gray-500 hover:text-rose-500 dark:text-slate-400 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg transition-colors"
            title="Delete Task"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};

export default TaskCard;
