import api from "./api";
import { createCrudService } from "./crudService";

export const shippingService = {
  ...createCrudService("shippings/"),

  async changeStatus(id, estado) {
    const response = await api.post(`shippings/${id}/change-status/`, {
      estado
    });
    return response.data;
  },

  async addIncident(id, payload) {
    const response = await api.post(`shippings/${id}/add-incident/`, payload);
    return response.data;
  }
};

export const shippingIncidentService = {
  ...createCrudService("shipping-incidents/"),

  async resolve(id) {
    const response = await api.post(`shipping-incidents/${id}/resolve/`);
    return response.data;
  }
};