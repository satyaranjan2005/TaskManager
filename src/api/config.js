// Network configuration for different environments
import { Platform } from 'react-native';

const getApiUrl = () => {
  // Force production URL for now
  return 'https://taskmanager-yj26.onrender.com/api/';
  
  // Commented out dev/prod logic for testing production
  // if (__DEV__) {
  //   if (Platform.OS === 'android') {
  //     // Android emulator uses 10.0.2.2 to access localhost
  //     return 'http://10.0.2.2:3000/api/';
  //   } else if (Platform.OS === 'ios') {
  //     // iOS simulator can use localhost
  //     return 'http://localhost:3000/api/';
  //   } else {
  //     // For web or other platforms
  //     return 'http://localhost:3000/api/';
  //   }
  // } else {
  //   // Production API URL
  //   return 'https://taskmanager-yj26.onrender.com/api/';
  // }
};

export default getApiUrl;
