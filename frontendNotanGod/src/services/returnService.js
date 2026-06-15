import { createCrudService } from "./crudService";

export const returnService = createCrudService("returns/");
export const refundService = createCrudService("refunds/");
