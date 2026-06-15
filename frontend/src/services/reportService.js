import api from "./api";

export async function downloadReport(format, type) {
  const response = await api.get(`reports/${format}/`, {
    params: { type },
    responseType: "blob"
  });
  return response.data;
}
