import api from './api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const authService = {
  // Login user
  login: async (email, password) => {
    try {
      console.log('Attempting login with:', { email, password: '***' });
      const response = await api.post('auth/login', { email, password });
      console.log('Login response:', response.data);
      const { token, user } = response.data;
      
      // Store token and user info
      await AsyncStorage.setItem('authToken', token);
      await AsyncStorage.setItem('user', JSON.stringify(user));
      
      return { token, user };
    } catch (error) {
      console.error('Login error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        url: error.config?.url
      });
      throw new Error(error.response?.data?.message || error.message || 'Login failed');
    }
  },

  // Register user
  signup: async (email, password) => {
    try {
      console.log('Attempting signup with:', { email, password: '***' });
      const response = await api.post('auth/signup', { email, password });
      console.log('Signup response:', response.data);
      const { token, user } = response.data;
      
      // Store token and user info
      await AsyncStorage.setItem('authToken', token);
      await AsyncStorage.setItem('user', JSON.stringify(user));
      
      return { token, user };
    } catch (error) {
      console.error('Signup error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        url: error.config?.url
      });
      throw new Error(error.response?.data?.message || error.message || 'Signup failed');
    }
  },

  // Verify token
  verifyToken: async () => {
    try {
      const response = await api.get('auth/verify');
      return response.data.user;
    } catch (error) {
      throw new Error('Token verification failed');
    }
  },

  // Logout user
  logout: async () => {
    try {
      await AsyncStorage.removeItem('authToken');
      await AsyncStorage.removeItem('user');
    } catch (error) {
      console.log('Error during logout:', error);
    }
  },

  // Get stored user
  getStoredUser: async () => {
    try {
      const userStr = await AsyncStorage.getItem('user');
      return userStr ? JSON.parse(userStr) : null;
    } catch (error) {
      return null;
    }
  },

  // Get stored token
  getStoredToken: async () => {
    try {
      return await AsyncStorage.getItem('authToken');
    } catch (error) {
      return null;
    }
  }
};
