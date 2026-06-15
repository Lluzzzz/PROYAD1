import { createCrudService } from "./crudService";

export const countryService = createCrudService("countries/");
export const categoryService = createCrudService("categories/");
export const currencyService = createCrudService("currencies/");
export const languageService = createCrudService("languages/");
export const productService = createCrudService("products/");
export const taxRuleService = createCrudService("tax-rules/");
export const shippingRuleService = createCrudService("shipping-rules/");
export const exchangeRateHistoryService = createCrudService("exchange-rates/");
export const exchangeRateService = exchangeRateHistoryService;
export const productTranslationService = createCrudService("translations/");
export const translationService = productTranslationService;
