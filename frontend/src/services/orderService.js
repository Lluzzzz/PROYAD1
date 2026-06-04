import { createCrudService } from "./crudService";

export const addressService = createCrudService("addresses/");
export const orderService = createCrudService("orders/");
