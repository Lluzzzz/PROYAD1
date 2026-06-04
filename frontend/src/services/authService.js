import api from "./api";

export async function login(correo, password) {
  const response = await api.post("auth/login/", { correo, password });
  const data = response.data;

  localStorage.setItem("access", data.access);
  localStorage.setItem("refresh", data.refresh);
  localStorage.setItem("user", JSON.stringify(data.user));
  localStorage.setItem("rol", data.user.rol);

  return data;
}

export async function registerUser(payload) {
  const response = await api.post("auth/register/", payload);
  return response.data;
}

export async function getMe() {
  const response = await api.get("auth/me/");
  return response.data;
}

export function logout() {
  localStorage.removeItem("access");
  localStorage.removeItem("refresh");
  localStorage.removeItem("user");
  localStorage.removeItem("rol");
}

export function getCurrentUser() {
  const value = localStorage.getItem("user");
  return value ? JSON.parse(value) : null;
}

export function getCurrentRole() {
  return localStorage.getItem("rol");
}

export function isAuthenticated() {
  return Boolean(localStorage.getItem("access"));
}
