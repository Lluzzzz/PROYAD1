import { createCrudService } from "./crudService";

export const shippingService = createCrudService("shippings/");
export const shippingIncidentService = createCrudService("shipping-incidents/");
