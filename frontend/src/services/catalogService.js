import { createCrudService } from "./crudService";

export const countryService = createCrudService("countries/");
export const categoryService = createCrudService("categories/");
export const currencyService = createCrudService("currencies/");
export const exchangeRateHistoryService = createCrudService("exchange-rate-history/");
export const languageService = createCrudService("languages/");
export const productService = createCrudService("products/");
export const productTranslationService = createCrudService("product-translations/");
export const taxRuleService = createCrudService("tax-rules/");
export const shippingRuleService = createCrudService("shipping-rules/");
