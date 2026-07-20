/**
 * services/api.js
 * ----------------
 * Single axios instance + typed-ish call wrappers for every backend
 * endpoint. Components never call axios directly -- they call these
 * functions, so the base URL, error unwrapping, and timeout policy
 * live in exactly one place.
 */

import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE_URL || '/api';

const client = axios.create({
  baseURL,
  timeout: 15000,
});

// The backend wraps every response as { success, data, meta } or
// { success:false, error }. Unwrap here so components just get data.
client.interceptors.response.use(
  (response) => response.data.data,
  (error) => {
    const message =
      error.response?.data?.error?.message || error.message || 'Network error';
    return Promise.reject(new Error(message));
  }
);

export async function fetchSummary() {
  return await client.get('/summary');
}

export async function fetchCities() {
  return await client.get('/cities');
}

export async function fetchStatistics() {
  return await client.get('/statistics');
}

export async function fetchInsights() {
  return await client.get('/insights');
}

export async function fetchLive(lat, lon, label) {
  return await client.get('/live', { params: { lat, lon, label } });
}

export default client;
