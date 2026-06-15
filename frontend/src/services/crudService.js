import api from "./api";

export function createCrudService(path) {
  return {
    path,
    async list(params = {}) {
      const response = await api.get(path, { params });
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
      const response = await api.patch(`${path}${id}/`, payload);
      return response.data;
    },
    async patch(id, payload) {
      const response = await api.patch(`${path}${id}/`, payload);
      return response.data;
    },
    async remove(id) {
      const response = await api.delete(`${path}${id}/`);
      return response.data;
    },
    async action(id, actionName, payload = {}) {
      const response = await api.post(`${path}${id}/${actionName}/`, payload);
      return response.data;
    }
  };
}
