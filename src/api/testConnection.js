import api from './api';

export const testConnection = async () => {
  try {
    console.log('Testing API connection...');
    const response = await fetch(api.defaults.baseURL.replace('/api/', ''));
    const data = await response.json();
    console.log('API connection test successful:', data);
    return true;
  } catch (error) {
    console.error('API connection test failed:', error);
    return false;
  }
};
