import api from "./api";

export function createCrudService(path) {
  return {
    async list() {
      const response = await api.get(path);
      return response.data;
    },
    async get(id) {
      const response = await api.get(`${path}${id}/`);
      return response.data;
    },
    async create(payload) {
      const response = await api.post(path, payload);
      return response.data;
    },
    async update(id, payload) {
      const response = await api.put(`${path}${id}/`, payload);
      return response.data;
    },
    async remove(id) {
      const response = await api.delete(`${path}${id}/`);
      return response.data;
    }
  };
}
