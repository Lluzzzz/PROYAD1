import api from "./api";

export function createCrudService(endpoint) {
  return {
    async list() {
      const response = await api.get(endpoint);
      return response.data;
    },
    async get(id) {
      const response = await api.get(`${endpoint}${id}/`);
      return response.data;
    },
    async create(data) {
      const response = await api.post(endpoint, data);
      return response.data;
    },
    async update(id, data) {
      const response = await api.patch(`${endpoint}${id}/`, data);
      return response.data;
    },
    async remove(id) {
      await api.delete(`${endpoint}${id}/`);
    },
    async action(id, action, data = {}) {
      const response = await api.post(`${endpoint}${id}/${action}/`, data);
      return response.data;
    }
  };
}
