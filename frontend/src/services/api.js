import axios from "axios";
import { API_BASE_URL } from "../config/appConfig";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response) {
      return Promise.reject({
        message: "No se pudo conectar con el backend. Verifica que Django este activo."
      });
    }

    if (error.response.status === 401) {
      localStorage.removeItem("access");
      localStorage.removeItem("refresh");
      localStorage.removeItem("user");
      localStorage.removeItem("rol");
    }

    return Promise.reject(error);
  }
);

export default api;
