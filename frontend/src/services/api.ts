import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// NOTE: Update this to your machine's LAN IP (not "localhost") when running on
// a physical device, or use 10.0.2.2 for the Android emulator talking to a
// backend running on your host machine.
export const API_BASE_URL = 'http://10.0.2.2:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach the stored JWT (if any) to every outgoing request
api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('authToken');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
