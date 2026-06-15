import api from "./api";

export async function getAnalytics(path) {
  const response = await api.get(`analytics/${path}/`);
  return response.data;
}
