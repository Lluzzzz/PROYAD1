import axios from "axios";
import { API_BASE_URL } from "../config/appConfig";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 25000,
  headers: {
    Accept: "application/json"
  }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access");
  const url = config.url || "";
  const isAuth = url.includes("auth/login/") || url.includes("auth/register/") || url.includes("auth/token/refresh/");
  if (token && !isAuth) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response) {
      return Promise.reject({ message: "No se pudo conectar con el backend. Verifica que Django este activo en http://127.0.0.1:8000." });
    }
    if (error.response.status === 401 && !error.config?.url?.includes("auth/login/")) {
      localStorage.removeItem("access");
      localStorage.removeItem("refresh");
      localStorage.removeItem("user");
      localStorage.removeItem("rol");
    }
    return Promise.reject(error);
  }
);

export default api;
