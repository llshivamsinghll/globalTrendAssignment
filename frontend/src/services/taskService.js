import api from './api';

const taskService = {
  // Get all tasks
  getAllTasks: async (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.search) params.append('search', filters.search);
    if (filters.status) params.append('status', filters.status);
    
    const queryString = params.toString();
    const response = await api.get(`/tasks/getTask${queryString ? `?${queryString}` : ''}`);
    return response.data;
  },

  // Get task by ID
  getTaskById: async (taskId) => {
    const response = await api.get(`/tasks/getTask/${taskId}`);
    return response.data;
  },

  // Create new task
  createTask: async (title, description) => {
    const response = await api.post('/tasks/create', {
      title,
      description,
    });
    return response.data;
  },

  // Update task
  updateTask: async (taskId, title, description) => {
    const response = await api.put(`/tasks/updateTask/${taskId}`, {
      title,
      description,
    });
    return response.data;
  },

  // Delete task
  deleteTask: async (taskId) => {
    const response = await api.delete(`/tasks/deleteTask/${taskId}`);
    return response.data;
  },

  // Toggle task completion status
  toggleTaskStatus: async (taskId) => {
    const response = await api.patch(`/tasks/toggleStatus/${taskId}`);
    return response.data;
  },
};

export default taskService;
