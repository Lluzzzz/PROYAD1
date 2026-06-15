import api from "./api";

function createService(endpoint) {
  return {
    async list() {
      const response = await api.get(endpoint);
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
    }
  };
}

export const countryService = createService("countries/");
export const categoryService = createService("categories/");
export const currencyService = createService("currencies/");
export const languageService = createService("languages/");
export const productService = createService("products/");
export const taxRuleService = createService("tax-rules/");
export const shippingRuleService = createService("shipping-rules/");
export const exchangeRateService = createService("exchange-rates/");
export const translationService = createService("translations/");