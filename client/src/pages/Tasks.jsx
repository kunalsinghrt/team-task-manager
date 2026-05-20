import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import taskService from '../services/taskService';
import projectService from '../services/projectService';
import Spinner from '../components/Spinner';
import Modal from '../components/Modal';
import TaskBoard from '../components/TaskBoard';
import { 
  Plus, 
  Search, 
  Filter, 
  Grid, 
  List, 
  Calendar, 
  User, 
  Tag, 
  AlertCircle,
  Clock,
  ArrowUpDown,
  Edit2,
  Trash2
} from 'lucide-react';

const Tasks = () => {
  const { user, showToast } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [projectMembers, setProjectMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters state
  const [filterProject, setFilterProject] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('board'); // 'board' or 'list'

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [activeTaskId, setActiveTaskId] = useState(null);

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [assignedToId, setAssignedToId] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [status, setStatus] = useState('Pending');
  const [dueDate, setDueDate] = useState('');

  useEffect(() => {
    fetchInitialData();
  }, []);

  // Refetch tasks when filters change
  useEffect(() => {
    fetchTasks();
  }, [filterProject, filterStatus, searchQuery]);

  // Load project members when selected project changes in form
  useEffect(() => {
    if (selectedProjectId) {
      const selectedProj = projects.find((p) => p._id === selectedProjectId);
      if (selectedProj) {
        // Members list inside project
        setProjectMembers(selectedProj.members || []);
      }
    } else {
      setProjectMembers([]);
    }
  }, [selectedProjectId, projects]);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const projData = await projectService.getProjects();
      setProjects(projData);
      
      const taskData = await taskService.getTasks();
      setTasks(taskData);
    } catch (error) {
      console.error(error);
      showToast('Failed to load tasks resources', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchTasks = async () => {
    try {
      const filters = {
        project: filterProject,
        status: filterStatus,
        search: searchQuery,
      };
      const data = await taskService.getTasks(filters);
      setTasks(data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleOpenCreateModal = () => {
    setEditMode(false);
    setTitle('');
    setDescription('');
    setSelectedProjectId(projects[0]?._id || '');
    setAssignedToId('');
    setPriority('Medium');
    setStatus('Pending');
    setDueDate('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (task) => {
    setEditMode(true);
    setActiveTaskId(task._id);
    setTitle(task.title);
    setDescription(task.description || '');
    setSelectedProjectId(task.project?._id || '');
    setAssignedToId(task.assignedTo?._id || '');
    setPriority(task.priority || 'Medium');
    setStatus(task.status || 'Pending');
    
    const formattedDate = task.dueDate ? task.dueDate.substring(0, 10) : '';
    setDueDate(formattedDate);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !selectedProjectId || !assignedToId || !dueDate) {
      showToast('Please fill in all required fields', 'error');
      return;
    }

    try {
      const payload = {
        title,
        description,
        project: selectedProjectId,
        assignedTo: assignedToId,
        priority,
        status,
        dueDate,
      };

      if (editMode) {
        const updated = await taskService.updateTask(activeTaskId, payload);
        setTasks((prev) => prev.map((t) => (t._id === activeTaskId ? updated : t)));
        showToast('Task updated successfully', 'success');
      } else {
        const created = await taskService.createTask(payload);
        setTasks((prev) => [created, ...prev]);
        showToast('Task created successfully', 'success');
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error(error);
      showToast(error.response?.data?.message || 'Error saving task', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await taskService.deleteTask(id);
        setTasks((prev) => prev.filter((t) => t._id !== id));
        showToast('Task removed successfully', 'success');
      } catch (error) {
        console.error(error);
        showToast('Error removing task', 'error');
      }
    }
  };

  // Drag-and-drop status update handler
  const handleStatusChange = async (taskId, newStatus) => {
    // Find task locally
    const originalTask = tasks.find((t) => t._id === taskId);
    if (!originalTask) return;
    if (originalTask.status === newStatus) return;

    // Check member permissions (Members can only update tasks assigned to them)
    if (!isAdmin && originalTask.assignedTo?._id !== user._id) {
      showToast('Cannot modify tasks assigned to other members', 'error');
      return;
    }

    // Optimistically update status
    setTasks((prev) =>
      prev.map((t) => (t._id === taskId ? { ...t, status: newStatus } : t))
    );

    try {
      const updated = await taskService.updateTask(taskId, { status: newStatus });
      // Apply exact populated server data
      setTasks((prev) => prev.map((t) => (t._id === taskId ? updated : t)));
      showToast(`Task status updated to ${newStatus}`, 'success');
    } catch (error) {
      console.error(error);
      // Revert change
      setTasks((prev) =>
        prev.map((t) => (t._id === taskId ? originalTask : t))
      );
      showToast(error.response?.data?.message || 'Error updating status', 'error');
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const getPriorityColor = (prio) => {
    switch (prio) {
      case 'High':
        return 'text-rose-600 bg-rose-50 dark:bg-rose-950/20 dark:text-rose-400';
      case 'Medium':
        return 'text-amber-600 bg-amber-50 dark:bg-amber-950/20 dark:text-amber-400';
      case 'Low':
      default:
        return 'text-slate-600 bg-slate-100 dark:bg-slate-800 dark:text-slate-400';
    }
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

  if (loading) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Workspace Tasks</h1>
          <p className="text-xs text-gray-500 dark:text-slate-400">
            {isAdmin 
              ? 'Organize task items using Kanban Columns or Grid view, assign team members, and check workflow statuses.'
              : 'Review your task board and drag cards to update progress.'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* View Mode Toggle */}
          <div className="flex items-center bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-1 shadow-sm shrink-0">
            <button
              onClick={() => setViewMode('board')}
              className={`p-2 rounded-lg transition-all ${
                viewMode === 'board'
                  ? 'bg-primary-500 text-white'
                  : 'text-gray-500 hover:text-gray-800 dark:text-slate-450 dark:hover:text-slate-200'
              }`}
              title="Board View"
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg transition-all ${
                viewMode === 'list'
                  ? 'bg-primary-500 text-white'
                  : 'text-gray-500 hover:text-gray-800 dark:text-slate-450 dark:hover:text-slate-200'
              }`}
              title="List View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          {isAdmin && (
            <button
              onClick={handleOpenCreateModal}
              className="flex items-center justify-center gap-2 bg-primary-500 hover:bg-primary-600 text-white font-semibold px-4 py-2.5 rounded-xl shadow-md shadow-primary-500/10 active:scale-[0.98] transition-all cursor-pointer text-sm"
            >
              <Plus className="w-4 h-4" />
              Add Task
            </button>
          )}
        </div>
      </div>

      {/* Filters Strip */}
      <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800/60 rounded-2xl p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-950 text-gray-905 dark:text-white placeholder-gray-400 dark:placeholder-slate-650 text-xs focus:outline-none focus:ring-2 focus:ring-primary-500 dark:focus:ring-primary-500/50"
          />
        </div>

        {/* Dropdowns */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Project Filter */}
          <div className="flex items-center gap-1.5 bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-800 rounded-xl px-3 py-1.5">
            <Tag className="w-3.5 h-3.5 text-gray-400 shrink-0" />
            <select
              value={filterProject}
              onChange={(e) => setFilterProject(e.target.value)}
              className="bg-transparent text-gray-700 dark:text-slate-300 text-xs focus:outline-none cursor-pointer pr-1"
            >
              <option value="">All Projects</option>
              {projects.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-1.5 bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-800 rounded-xl px-3 py-1.5">
            <Filter className="w-3.5 h-3.5 text-gray-400 shrink-0" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-transparent text-gray-700 dark:text-slate-300 text-xs focus:outline-none cursor-pointer pr-1"
            >
              <option value="">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        </div>

      </div>

      {/* Main Task View Content */}
      {tasks.length > 0 ? (
        viewMode === 'board' ? (
          <TaskBoard
            tasks={tasks}
            onEdit={handleOpenEditModal}
            onDelete={handleDelete}
            onStatusChange={handleStatusChange}
          />
        ) : (
          /* Tabular List Grid view */
          <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800/60 rounded-3xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 dark:bg-slate-850/50 border-b border-gray-150 dark:border-slate-800 text-[11px] font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider">
                    <th className="px-6 py-4">Task Name</th>
                    <th className="px-6 py-4">Project</th>
                    <th className="px-6 py-4">Assigned To</th>
                    <th className="px-6 py-4">Due Date</th>
                    <th className="px-6 py-4">Priority</th>
                    <th className="px-6 py-4">Status</th>
                    {isAdmin && <th className="px-6 py-4 text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-slate-800/80 text-xs">
                  {tasks.map((task) => (
                    <tr 
                      key={task._id} 
                      className="hover:bg-gray-50/50 dark:hover:bg-slate-850/20 transition-colors"
                    >
                      {/* Name */}
                      <td className="px-6 py-4">
                        <div className="font-semibold text-gray-900 dark:text-white">
                          {task.title}
                        </div>
                        {task.description && (
                          <div className="text-[10px] text-gray-400 dark:text-slate-500 mt-0.5 line-clamp-1 max-w-sm">
                            {task.description}
                          </div>
                        )}
                      </td>
                      
                      {/* Project */}
                      <td className="px-6 py-4 text-gray-600 dark:text-slate-350">
                        {task.project?.name || 'No Project'}
                      </td>
                      
                      {/* Assignee */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5">
                          <div className="w-5 h-5 rounded-full bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-[9px]">
                            {task.assignedTo?.name?.charAt(0).toUpperCase()}
                          </div>
                          <span className="font-medium text-gray-700 dark:text-slate-300">
                            {task.assignedTo?.name}
                          </span>
                        </div>
                      </td>
                      
                      {/* Due Date */}
                      <td className="px-6 py-4 text-gray-500 dark:text-slate-400">
                        {formatDate(task.dueDate)}
                      </td>
                      
                      {/* Priority */}
                      <td className="px-6 py-4">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border capitalize ${getPriorityColor(task.priority)} border-current/10`}>
                          {task.priority}
                        </span>
                      </td>
                      
                      {/* Status Dropdown / Badge */}
                      <td className="px-6 py-4">
                        {!isAdmin && task.assignedTo?._id !== user._id ? (
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border capitalize ${getStatusBadge(task.status)} border-current/10`}>
                            {task.status}
                          </span>
                        ) : (
                          <select
                            value={task.status}
                            onChange={(e) => handleStatusChange(task._id, e.target.value)}
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-md border capitalize bg-white dark:bg-slate-900 border-gray-250 dark:border-slate-800 text-gray-700 dark:text-slate-300 cursor-pointer`}
                          >
                            <option value="Pending">Pending</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Completed">Completed</option>
                          </select>
                        )}
                      </td>

                      {/* Actions */}
                      {isAdmin && (
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleOpenEditModal(task)}
                              className="p-1 text-gray-400 hover:text-primary-500 dark:hover:text-primary-400 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDelete(task._id)}
                              className="p-1 text-gray-400 hover:text-rose-500 dark:hover:text-rose-455 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800/80 rounded-3xl p-16 text-center shadow-sm">
          <Clock className="w-12 h-12 text-gray-300 dark:text-slate-700 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">No Tasks Found</h3>
          <p className="text-sm text-gray-500 dark:text-slate-400 max-w-sm mx-auto">
            No tasks fit the selected filters. Use alternative project/status search options.
          </p>
          {isAdmin && (
            <button
              onClick={handleOpenCreateModal}
              className="mt-6 inline-flex items-center gap-2 bg-primary-500 hover:bg-primary-600 text-white font-semibold px-4 py-2.5 rounded-xl shadow-md shadow-primary-500/15 cursor-pointer text-sm"
            >
              <Plus className="w-4 h-4" />
              Add Task
            </button>
          )}
        </div>
      )}

      {/* Add / Edit Task Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editMode ? 'Edit Task Details' : 'Create New Task'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Task Title */}
          <div>
            <label className="block text-xs font-bold text-gray-600 dark:text-slate-400 uppercase tracking-wider mb-1">
              Task Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-950 text-gray-909 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 dark:focus:ring-primary-500/50"
              placeholder="e.g. Design Landing Page Mockup"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-gray-600 dark:text-slate-400 uppercase tracking-wider mb-1">
              Task Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-950 text-gray-909 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 dark:focus:ring-primary-500/50"
              placeholder="Scope details for this task..."
            />
          </div>

          {/* Project Selection */}
          <div>
            <label className="block text-xs font-bold text-gray-600 dark:text-slate-400 uppercase tracking-wider mb-1">
              Project *
            </label>
            <select
              value={selectedProjectId}
              onChange={(e) => {
                setSelectedProjectId(e.target.value);
                setAssignedToId(''); // Reset assignee when project changes
              }}
              required
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-950 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 dark:focus:ring-primary-500/50 cursor-pointer"
            >
              <option value="" disabled>Select project...</option>
              {projects.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          {/* Assigned To Selection */}
          <div>
            <label className="block text-xs font-bold text-gray-600 dark:text-slate-400 uppercase tracking-wider mb-1">
              Assigned Member *
            </label>
            <select
              value={assignedToId}
              onChange={(e) => setAssignedToId(e.target.value)}
              required
              disabled={!selectedProjectId}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-950 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 dark:focus:ring-primary-500/50 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed"
            >
              <option value="">Select team member...</option>
              {projectMembers.map((member) => (
                <option key={member._id} value={member._id}>
                  {member.name} ({member.email})
                </option>
              ))}
            </select>
            {!selectedProjectId && (
              <p className="text-[10px] text-gray-400 dark:text-slate-500 mt-1 font-medium">
                Please select a project first to load its active members.
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Priority */}
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-slate-400 uppercase tracking-wider mb-1">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-950 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 cursor-pointer"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>

            {/* Status */}
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-slate-400 uppercase tracking-wider mb-1">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-950 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 cursor-pointer"
              >
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          {/* Due Date */}
          <div>
            <label className="block text-xs font-bold text-gray-600 dark:text-slate-400 uppercase tracking-wider mb-1">
              Due Date *
            </label>
            <input
              type="date"
              required
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-950 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 dark:focus:ring-primary-500/50 cursor-pointer"
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 dark:border-slate-800/80">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-primary-500 hover:bg-primary-600 text-white font-semibold px-4 py-2 rounded-xl text-xs shadow-md shadow-primary-500/10 transition-all cursor-pointer"
            >
              {editMode ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </Modal>

    </div>
  );
};

export default Tasks;
