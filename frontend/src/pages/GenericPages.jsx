import { useLocation } from "react-router-dom";
import CrudPage from "../components/CrudPage";
import { userService } from "../services/userService";
import {
  countryService,
  categoryService,
  currencyService,
  languageService,
  productService,
  taxRuleService,
  shippingRuleService,
  exchangeRateService,
  translationService
} from "../services/catalogService";

const pageConfig = {
  users: {
    title: "Usuarios",
    service: userService,
    fields: ["nombre", "correo", "telefono", "direccion", "rol"]
  },
  countries: {
    title: "Paises",
    service: countryService,
    fields: ["nombre", "codigo"]
  },
  categories: {
    title: "Categorias",
    service: categoryService,
    fields: ["nombre", "descripcion"]
  },
  currencies: {
    title: "Monedas",
    service: currencyService,
    fields: ["codigo", "nombre", "tipo_cambio"]
  },
  languages: {
    title: "Idiomas",
    service: languageService,
    fields: ["codigo", "nombre"]
  },
  products: {
    title: "Productos",
    service: productService,
    fields: ["sku", "nombre", "descripcion", "precio_base", "stock", "peso", "categoria", "stock_minimo", "volumen"]
  },
  taxRules: {
    title: "Impuestos",
    service: taxRuleService,
    fields: ["pais", "porcentaje", "descripcion"]
  },
  shippingRules: {
    title: "Reglas de envio",
    service: shippingRuleService,
    fields: ["pais", "operador", "modalidad", "costo_base", "costo_por_kg", "tiempo_estimado"]
  },
  exchangeRates: {
    title: "Tipos de cambio",
    service: exchangeRateService,
    fields: ["moneda_origen", "moneda_destino", "tipo_cambio"]
  },
  translations: {
    title: "Traducciones",
    service: translationService,
    fields: ["producto", "idioma", "nombre", "descripcion"]
  }
};

const aliases = {
  tax: "taxRules",
  impuestos: "taxRules",
  "tax-rules": "taxRules",
  exchange: "exchangeRates",
  "exchange-rates": "exchangeRates",
  tiposCambio: "exchangeRates",
  shipping: "shippingRules",
  "shipping-rules": "shippingRules",
  reglasEnvio: "shippingRules",
  traducciones: "translations"
};

export default function GenericPage({ type }) {
  const location = useLocation();
  const pathType = location.pathname.replace("/", "");
  const rawType = type || pathType;
  const currentType = aliases[rawType] || rawType;
  const config = pageConfig[currentType];

  if (!config) {
    return (
      <div className="page">
        <h1>Pagina no encontrada</h1>
        <p>{rawType}</p>
      </div>
    );
  }

  return (
    <CrudPage
      key={currentType}
      title={config.title}
      service={config.service}
      fields={config.fields}
    />
  );
}