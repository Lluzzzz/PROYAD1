import { createCrudService } from "./crudService";

export const categoryService = createCrudService("categories/");
export const currencyService = createCrudService("currencies/");
export const languageService = createCrudService("languages/");
export const productService = createCrudService("products/");
