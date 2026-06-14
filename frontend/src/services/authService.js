import api from "./api";

export async function login(correo, password) {
  const response = await api.post("auth/login/", { correo, password });
  const data = response.data;
  const token = data.access || data.token || data.access_token;
  const user = data.user || data.usuario || data;
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
  return { token, user };
}

export function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}

export function getUser() {
  try {
    return JSON.parse(localStorage.getItem("user")) || null;
  } catch {
    return null;
  }
}

export function getRole(user) {
  return (user?.rol || user?.role || "").toUpperCase();
}
