import api from './api';

const getTasks = async (filters = {}) => {
  const { project, status, search } = filters;
  const params = new URLSearchParams();
  
  if (project) params.append('project', project);
  if (status) params.append('status', status);
  if (search) params.append('search', search);

  const response = await api.get(`/tasks?${params.toString()}`);
  return response.data;
};

const createTask = async (taskData) => {
  const response = await api.post('/tasks', taskData);
  return response.data;
};

const updateTask = async (id, taskData) => {
  const response = await api.put(`/tasks/${id}`, taskData);
  return response.data;
};

const deleteTask = async (id) => {
  const response = await api.delete(`/tasks/${id}`);
  return response.data;
};

const getDashboardMetrics = async () => {
  const response = await api.get('/tasks/dashboard');
  return response.data;
};

const taskService = {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  getDashboardMetrics,
};

export default taskService;
