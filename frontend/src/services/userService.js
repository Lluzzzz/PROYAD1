import api from "./api";

export const userService = {
  async list() {
    const response = await api.get("users/");
    return response.data;
  },
  async create(data) {
    const response = await api.post("users/", data);
    return response.data;
  },
  async update(id, data) {
    const response = await api.patch(`users/${id}/`, data);
    return response.data;
  },
  async remove(id) {
    await api.delete(`users/${id}/`);
  }
};