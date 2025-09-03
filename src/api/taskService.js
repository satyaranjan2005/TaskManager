import api from './api';

export const taskService = {
  // Get all tasks
  getTasks: async (filters = {}) => {
    try {
      const params = new URLSearchParams();
      
      if (filters.status) params.append('status', filters.status);
      if (filters.priority) params.append('priority', filters.priority);
      if (filters.sortBy) params.append('sortBy', filters.sortBy);
      if (filters.order) params.append('order', filters.order);
      
      const response = await api.get(`tasks?${params.toString()}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch tasks');
    }
  },

  // Get task by ID
  getTaskById: async (id) => {
    try {
      const response = await api.get(`tasks/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch task');
    }
  },

  // Create new task
  createTask: async (taskData) => {
    try {
      const response = await api.post('tasks', taskData);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to create task');
    }
  },

  // Update task
  updateTask: async (id, taskData) => {
    try {
      const response = await api.put(`tasks/${id}`, taskData);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to update task');
    }
  },

  // Delete task
  deleteTask: async (id) => {
    try {
      const response = await api.delete(`tasks/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to delete task');
    }
  },

  // Toggle task status
  toggleTaskStatus: async (id) => {
    try {
      const response = await api.patch(`tasks/${id}/toggle`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to toggle task status');
    }
  },

  // Get task statistics
  getTaskStats: async () => {
    try {
      const response = await api.get('tasks/stats');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch task statistics');
    }
  }
};
