import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: '/api',
  withCredentials: true,
});

// DO NOT redirect on 401 here — the AppContext and ProtectedRoute
// handle unauthenticated state cleanly via React Router.
// A window.location redirect causes a full page reload loop.
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error)
);

export default axiosInstance;
