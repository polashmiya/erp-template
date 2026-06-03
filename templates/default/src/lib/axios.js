import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "{{API_BASE_URL}}",
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("ibos_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("ibos_user");
      localStorage.removeItem("ibos_token");
      localStorage.removeItem("ibos_menus");
      localStorage.removeItem("ibos_permissions");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default api;
