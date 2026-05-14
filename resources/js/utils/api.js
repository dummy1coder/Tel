import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api",
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("auth_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const currentPath = window.location.pathname;

    if (error.response) {
      if (error.response.status === 401) {
        // ❗ DO NOT redirect if already on login page
        if (currentPath !== "/login") {
          localStorage.removeItem("auth_token");
          localStorage.removeItem("user");
          window.location.href = "/login";
        }
      } else if (error.response.status === 403) {
        // Let login page handle this instead of breaking flow
        return Promise.reject(error);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
