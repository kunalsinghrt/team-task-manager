import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import projectService from '../services/projectService';
import authService from '../services/authService';
import Spinner from '../components/Spinner';
import Modal from '../components/Modal';
import { 
  FolderKanban, 
  Calendar, 
  Users, 
  Plus, 
  Edit, 
  Trash2, 
  ChevronRight,
  ShieldAlert
} from 'lucide-react';

const Projects = () => {
  const { user, showToast } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [projects, setProjects] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [activeProjectId, setActiveProjectId] = useState(null);

  // Form states
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');
  const [selectedMembers, setSelectedMembers] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const projData = await projectService.getProjects();
      setProjects(projData);

      if (isAdmin) {
        const users = await authService.getUsers();
        // Exclude current logged in admin from member lists since they own it
        setTeamMembers(users.filter(u => u._id !== user._id));
      }
    } catch (error) {
      console.error(error);
      showToast('Failed to load project details', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreateModal = () => {
    setEditMode(false);
    setName('');
    setDescription('');
    setDeadline('');
    setSelectedMembers([]);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (project) => {
    setEditMode(true);
    setActiveProjectId(project._id);
    setName(project.name);
    setDescription(project.description);
    // Format date string to YYYY-MM-DD for date input
    const formattedDate = project.deadline ? project.deadline.substring(0, 10) : '';
    setDeadline(formattedDate);
    setSelectedMembers(project.members.map((m) => m._id));
    setIsModalOpen(true);
  };

  const handleToggleMember = (memberId) => {
    setSelectedMembers((prev) =>
      prev.includes(memberId)
        ? prev.filter((id) => id !== memberId)
        : [...prev, memberId]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !description || !deadline) {
      showToast('Please fill in all required fields', 'error');
      return;
    }

    try {
      const payload = { name, description, deadline, members: selectedMembers };
      if (editMode) {
        const updated = await projectService.updateProject(activeProjectId, payload);
        setProjects((prev) => prev.map((p) => (p._id === activeProjectId ? updated : p)));
        showToast('Project updated successfully', 'success');
      } else {
        const created = await projectService.createProject(payload);
        setProjects((prev) => [...prev, created]);
        showToast('Project created successfully', 'success');
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error(error);
      showToast(error.response?.data?.message || 'Error saving project', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this project? This will also delete all tasks associated with it.')) {
      try {
        await projectService.deleteProject(id);
        setProjects((prev) => prev.filter((p) => p._id !== id));
        showToast('Project deleted successfully', 'success');
      } catch (error) {
        console.error(error);
        showToast('Error deleting project', 'error');
      }
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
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
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Workspace Projects</h1>
          <p className="text-xs text-gray-500 dark:text-slate-400">
            {isAdmin 
              ? 'Create and manage your team\'s projects, add members, and monitor milestones.'
              : 'View projects you are assigned to as a collaborator.'}
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={handleOpenCreateModal}
            className="flex items-center justify-center gap-2 bg-primary-500 hover:bg-primary-600 text-white font-semibold px-4 py-2.5 rounded-xl shadow-md shadow-primary-500/10 active:scale-[0.98] transition-all cursor-pointer text-sm self-start sm:self-center"
          >
            <Plus className="w-4 h-4" />
            New Project
          </button>
        )}
      </div>

      {/* Projects list */}
      {projects.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => {
            const isOverdue = new Date(project.deadline) < new Date();
            
            return (
              <div
                key={project._id}
                className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800/60 rounded-3xl p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="bg-primary-50 dark:bg-primary-950/40 p-2.5 rounded-2xl text-primary-500 shrink-0">
                      <FolderKanban className="w-5 h-5" />
                    </div>
                    <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      {isAdmin && (
                        <>
                          <button
                            onClick={() => handleOpenEditModal(project)}
                            className="p-1.5 text-gray-400 hover:text-primary-500 dark:hover:text-primary-400 hover:bg-gray-100 dark:hover:bg-slate-800/50 rounded-lg transition-colors"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(project._id)}
                            className="p-1.5 text-gray-400 hover:text-rose-500 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Project Details */}
                  <h3 className="font-bold text-gray-900 dark:text-white text-lg group-hover:text-primary-500 dark:group-hover:text-primary-400 transition-colors">
                    {project.name}
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-slate-400 mt-2 line-clamp-3 leading-relaxed">
                    {project.description}
                  </p>
                </div>

                {/* Footer details: Members & Deadline */}
                <div className="mt-6 pt-5 border-t border-gray-100 dark:border-slate-800/80 space-y-4">
                  {/* Deadline date */}
                  <div className="flex items-center gap-2 text-[11px] font-semibold text-gray-500 dark:text-slate-400">
                    <Calendar className="w-4 h-4 text-gray-400 shrink-0" />
                    <span className={isOverdue ? 'text-rose-500' : ''}>
                      Deadline: {formatDate(project.deadline)}
                    </span>
                    {isOverdue && (
                      <span className="text-[9px] bg-rose-50 text-rose-650 border border-rose-100 px-1 rounded uppercase tracking-wider font-bold dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/20">
                        Overdue
                      </span>
                    )}
                  </div>

                  {/* Team Members List */}
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1 text-gray-500 dark:text-slate-400">
                      <Users className="w-4 h-4 text-gray-400" />
                      <span className="font-medium">Collaborators</span>
                    </div>

                    <div className="flex -space-x-1.5 overflow-hidden">
                      {project.members && project.members.length > 0 ? (
                        project.members.slice(0, 4).map((member) => (
                          <div
                            key={member._id}
                            title={`${member.name} (${member.role})`}
                            className="w-6.5 h-6.5 rounded-full border-2 border-white dark:border-slate-900 bg-primary-100 dark:bg-primary-950 text-primary-600 dark:text-primary-400 flex items-center justify-center font-bold text-[9px] cursor-help"
                          >
                            {member.name.charAt(0).toUpperCase()}
                          </div>
                        ))
                      ) : (
                        <span className="text-[10px] text-gray-400 font-medium">None</span>
                      )}
                      {project.members?.length > 4 && (
                        <div className="w-6.5 h-6.5 rounded-full border-2 border-white dark:border-slate-900 bg-gray-100 dark:bg-slate-800 text-gray-500 dark:text-slate-400 flex items-center justify-center font-bold text-[9px]">
                          +{project.members.length - 4}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800/80 rounded-3xl p-16 text-center shadow-sm">
          <FolderKanban className="w-12 h-12 text-gray-300 dark:text-slate-700 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">No Projects Found</h3>
          <p className="text-sm text-gray-500 dark:text-slate-400 max-w-sm mx-auto">
            {isAdmin 
              ? 'Get started by creating your first project and assigning tasks.'
              : 'You have not been added to any projects yet. Contact your administrator.'}
          </p>
          {isAdmin && (
            <button
              onClick={handleOpenCreateModal}
              className="mt-6 inline-flex items-center gap-2 bg-primary-500 hover:bg-primary-600 text-white font-semibold px-4 py-2.5 rounded-xl shadow-md shadow-primary-500/15 cursor-pointer text-sm"
            >
              <Plus className="w-4 h-4" />
              Create Project
            </button>
          )}
        </div>
      )}

      {/* Create / Edit Project Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editMode ? 'Edit Project Details' : 'Create New Project'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Project Name */}
          <div>
            <label className="block text-xs font-bold text-gray-600 dark:text-slate-400 uppercase tracking-wider mb-1">
              Project Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-950 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 dark:focus:ring-primary-500/50 focus:border-transparent transition-all"
              placeholder="e.g. Website Redesign"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-gray-600 dark:text-slate-400 uppercase tracking-wider mb-1">
              Project Description *
            </label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-950 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 dark:focus:ring-primary-500/50 focus:border-transparent transition-all"
              placeholder="Describe the scope and goals of this project..."
            />
          </div>

          {/* Deadline */}
          <div>
            <label className="block text-xs font-bold text-gray-600 dark:text-slate-400 uppercase tracking-wider mb-1">
              Deadline Date *
            </label>
            <input
              type="date"
              required
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-950 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 dark:focus:ring-primary-500/50 focus:border-transparent transition-all cursor-pointer"
            />
          </div>

          {/* Add Members Checklist */}
          <div>
            <label className="block text-xs font-bold text-gray-600 dark:text-slate-400 uppercase tracking-wider mb-2">
              Add Team Collaborators
            </label>
            
            {teamMembers.length > 0 ? (
              <div className="border border-gray-200 dark:border-slate-800 rounded-xl bg-gray-50 dark:bg-slate-950 p-3 max-h-40 overflow-y-auto space-y-2">
                {teamMembers.map((member) => (
                  <label
                    key={member._id}
                    className="flex items-center gap-3 px-2 py-1.5 hover:bg-gray-150 dark:hover:bg-slate-900 rounded-lg cursor-pointer transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={selectedMembers.includes(member._id)}
                      onChange={() => handleToggleMember(member._id)}
                      className="rounded border-gray-300 dark:border-slate-800 text-primary-600 focus:ring-primary-500 w-4 h-4 cursor-pointer"
                    />
                    <div className="text-xs">
                      <span className="block font-semibold text-gray-900 dark:text-white">
                        {member.name}
                      </span>
                      <span className="text-[10px] text-gray-500 dark:text-slate-400">
                        {member.email} ({member.role})
                      </span>
                    </div>
                  </label>
                ))}
              </div>
            ) : (
              <p className="text-[11px] text-gray-400 dark:text-slate-500 border border-dashed border-gray-200 dark:border-slate-800 rounded-xl p-4 text-center font-medium">
                No users found in team. Register member accounts to add them.
              </p>
            )}
          </div>

          {/* Form Actions */}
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
              {editMode ? 'Save Changes' : 'Create Project'}
            </button>
          </div>
        </form>
      </Modal>

    </div>
  );
};

export default Projects;
