import CrudPage from "../components/CrudPage.jsx";
import { countryService, categoryService, currencyService, exchangeRateHistoryService, languageService, productService, productTranslationService, taxRuleService, shippingRuleService } from "../services/catalogService";
import { userService } from "../services/userService";
import { normalizeList, toOptions, formatMoney } from "../utils/formatters";
import { isPositive, isZeroPositive } from "../utils/validators";

async function loadOptions() {
  const [countries, categories, currencies, languages, products] = await Promise.all([
    countryService.list(),
    categoryService.list(),
    currencyService.list(),
    languageService.list(),
    productService.list()
  ]);
  return {
    countries: toOptions(countries, "id", "nombre"),
    categories: toOptions(categories, "id", "nombre"),
    currencies: toOptions(currencies, "id", (item) => `${item.codigo} - ${item.nombre}`),
    languages: toOptions(languages, "id", (item) => `${item.codigo} - ${item.nombre}`),
    products: normalizeList(products).map((item) => ({ value: item.id, label: `${item.sku} - ${item.nombre}` }))
  };
}

export function UserPage() {
  return (
    <CrudPage
      title="Usuarios"
      subtitle="Gestion de cuentas y roles"
      service={userService}
      loadOptions={loadOptions}
      initialForm={{ nombre: "", correo: "", telefono: "", direccion: "", password: "", pais: "", idioma_preferido: "", moneda_preferida: "", rol: "CLIENTE", estado: true }}
      required={["nombre", "correo", "rol"]}
      columns={[
        { key: "id", label: "ID" },
        { key: "nombre", label: "Nombre" },
        { key: "correo", label: "Correo" },
        { key: "rol", label: "Rol" },
        { key: "estado", label: "Estado", render: (row) => row.estado ? "Activo" : "Inactivo" }
      ]}
      fields={[
        { name: "nombre", label: "Nombre" },
        { name: "correo", label: "Correo", type: "email" },
        { name: "telefono", label: "Telefono" },
        { name: "direccion", label: "Direccion" },
        { name: "password", label: "Contrasena", type: "password" },
        { name: "pais", label: "Pais", type: "select", options: (options) => options.countries },
        { name: "idioma_preferido", label: "Idioma", type: "select", options: (options) => options.languages },
        { name: "moneda_preferida", label: "Moneda", type: "select", options: (options) => options.currencies },
        { name: "rol", label: "Rol", type: "select", staticOptions: [
          { value: "ADMIN", label: "ADMIN" },
          { value: "CLIENTE", label: "CLIENTE" },
          { value: "LOGISTICA", label: "LOGISTICA" },
          { value: "ALMACEN", label: "ALMACEN" }
        ] }
      ]}
      mapPayload={(form) => {
        const payload = { ...form };
        if (!payload.password) delete payload.password;
        payload.pais = payload.pais ? Number(payload.pais) : null;
        payload.idioma_preferido = payload.idioma_preferido ? Number(payload.idioma_preferido) : null;
        payload.moneda_preferida = payload.moneda_preferida ? Number(payload.moneda_preferida) : null;
        return payload;
      }}
    />
  );
}

export function CountryPage() {
  return (
    <CrudPage
      title="Paises"
      subtitle="Paises habilitados para comercio internacional"
      service={countryService}
      initialForm={{ nombre: "", codigo: "", estado: true }}
      required={["nombre", "codigo"]}
      columns={[
        { key: "id", label: "ID" },
        { key: "nombre", label: "Pais" },
        { key: "codigo", label: "Codigo" },
        { key: "estado", label: "Estado", render: (row) => row.estado ? "Activo" : "Inactivo" }
      ]}
      fields={[{ name: "nombre", label: "Nombre" }, { name: "codigo", label: "Codigo" }]}
      mapPayload={(form) => ({ ...form, codigo: form.codigo.toUpperCase() })}
    />
  );
}

export function CategoryPage() {
  return (
    <CrudPage
      title="Categorias"
      subtitle="Clasificacion del catalogo"
      service={categoryService}
      initialForm={{ nombre: "", descripcion: "", estado: true }}
      required={["nombre"]}
      columns={[
        { key: "id", label: "ID" },
        { key: "nombre", label: "Nombre" },
        { key: "descripcion", label: "Descripcion" },
        { key: "estado", label: "Estado", render: (row) => row.estado ? "Activo" : "Inactivo" }
      ]}
      fields={[{ name: "nombre", label: "Nombre" }, { name: "descripcion", label: "Descripcion", type: "textarea" }]}
    />
  );
}

export function CurrencyPage() {
  return (
    <CrudPage
      title="Monedas"
      subtitle="Tipos de cambio configurados"
      service={currencyService}
      initialForm={{ codigo: "", nombre: "", tipo_cambio: "", estado: true }}
      required={["codigo", "nombre", "tipo_cambio"]}
      columns={[
        { key: "id", label: "ID" },
        { key: "codigo", label: "Codigo" },
        { key: "nombre", label: "Nombre" },
        { key: "tipo_cambio", label: "Cambio" },
        { key: "estado", label: "Estado", render: (row) => row.estado ? "Activo" : "Inactivo" }
      ]}
      fields={[
        { name: "codigo", label: "Codigo" },
        { name: "nombre", label: "Nombre" },
        { name: "tipo_cambio", label: "Tipo cambio", type: "number", validate: (value) => !isPositive(value) ? "Debe ser mayor a cero" : "" }
      ]}
      mapPayload={(form) => ({ ...form, codigo: form.codigo.toUpperCase(), tipo_cambio: String(form.tipo_cambio) })}
    />
  );
}

export function LanguagePage() {
  return (
    <CrudPage
      title="Idiomas"
      subtitle="Idiomas disponibles"
      service={languageService}
      initialForm={{ codigo: "", nombre: "", estado: true }}
      required={["codigo", "nombre"]}
      columns={[
        { key: "id", label: "ID" },
        { key: "codigo", label: "Codigo" },
        { key: "nombre", label: "Nombre" },
        { key: "estado", label: "Estado", render: (row) => row.estado ? "Activo" : "Inactivo" }
      ]}
      fields={[{ name: "codigo", label: "Codigo" }, { name: "nombre", label: "Nombre" }]}
      mapPayload={(form) => ({ ...form, codigo: form.codigo.toLowerCase() })}
    />
  );
}

export function ProductAdminPage() {
  return (
    <CrudPage
      title="Productos"
      subtitle="Gestion administrativa del catalogo"
      service={productService}
      loadOptions={loadOptions}
      initialForm={{ categoria: "", sku: "", nombre: "", descripcion: "", precio_base: "", stock: "", stock_minimo: "5", peso: "0", volumen: "0", estado: true }}
      required={["categoria", "sku", "nombre", "descripcion", "precio_base", "stock", "stock_minimo", "peso", "volumen"]}
      columns={[
        { key: "id", label: "ID" },
        { key: "sku", label: "SKU" },
        { key: "nombre", label: "Producto" },
        { key: "categoria_nombre", label: "Categoria" },
        { key: "precio_base", label: "Precio", render: (row) => formatMoney(row.precio_base) },
        { key: "stock", label: "Stock" },
        { key: "stock_bajo", label: "Stock bajo", render: (row) => row.stock_bajo ? "Si" : "No" },
        { key: "estado", label: "Estado", render: (row) => row.estado ? "Activo" : "Inactivo" }
      ]}
      fields={[
        { name: "categoria", label: "Categoria", type: "select", options: (options) => options.categories },
        { name: "sku", label: "SKU" },
        { name: "nombre", label: "Nombre" },
        { name: "descripcion", label: "Descripcion", type: "textarea" },
        { name: "precio_base", label: "Precio base", type: "number", validate: (value) => !isPositive(value) ? "Debe ser mayor a cero" : "" },
        { name: "stock", label: "Stock", type: "number", validate: (value) => !isZeroPositive(value) ? "No puede ser negativo" : "" },
        { name: "stock_minimo", label: "Stock minimo", type: "number", validate: (value) => !isZeroPositive(value) ? "No puede ser negativo" : "" },
        { name: "peso", label: "Peso", type: "number", validate: (value) => !isZeroPositive(value) ? "No puede ser negativo" : "" },
        { name: "volumen", label: "Volumen", type: "number", validate: (value) => !isZeroPositive(value) ? "No puede ser negativo" : "" }
      ]}
      mapPayload={(form) => ({
        ...form,
        categoria: Number(form.categoria),
        precio_base: String(form.precio_base),
        stock: Number(form.stock),
        stock_minimo: Number(form.stock_minimo),
        peso: String(form.peso),
        volumen: String(form.volumen)
      })}
    />
  );
}

export function ProductTranslationPage() {
  return (
    <CrudPage
      title="Traducciones"
      subtitle="Traducciones por producto e idioma"
      service={productTranslationService}
      loadOptions={loadOptions}
      initialForm={{ producto: "", idioma: "", nombre: "", descripcion: "", estado: true }}
      required={["producto", "idioma", "nombre", "descripcion"]}
      columns={[
        { key: "id", label: "ID" },
        { key: "producto_nombre", label: "Producto" },
        { key: "idioma_codigo", label: "Idioma" },
        { key: "nombre", label: "Nombre" },
        { key: "estado", label: "Estado", render: (row) => row.estado ? "Activo" : "Inactivo" }
      ]}
      fields={[
        { name: "producto", label: "Producto", type: "select", options: (options) => options.products },
        { name: "idioma", label: "Idioma", type: "select", options: (options) => options.languages },
        { name: "nombre", label: "Nombre" },
        { name: "descripcion", label: "Descripcion", type: "textarea" }
      ]}
      mapPayload={(form) => ({ ...form, producto: Number(form.producto), idioma: Number(form.idioma) })}
    />
  );
}

export function TaxRulePage() {
  return (
    <CrudPage
      title="Impuestos"
      subtitle="Reglas tributarias por pais"
      service={taxRuleService}
      loadOptions={loadOptions}
      initialForm={{ pais: "", porcentaje: "", descripcion: "", estado: true }}
      required={["pais", "porcentaje", "descripcion"]}
      columns={[
        { key: "id", label: "ID" },
        { key: "pais_nombre", label: "Pais" },
        { key: "porcentaje", label: "Porcentaje" },
        { key: "descripcion", label: "Descripcion" },
        { key: "estado", label: "Estado", render: (row) => row.estado ? "Activo" : "Inactivo" }
      ]}
      fields={[
        { name: "pais", label: "Pais", type: "select", options: (options) => options.countries },
        { name: "porcentaje", label: "Porcentaje", type: "number", validate: (value) => !isZeroPositive(value) ? "No puede ser negativo" : "" },
        { name: "descripcion", label: "Descripcion" }
      ]}
      mapPayload={(form) => ({ ...form, pais: Number(form.pais), porcentaje: String(form.porcentaje) })}
    />
  );
}

export function ShippingRulePage() {
  return (
    <CrudPage
      title="Reglas envio"
      subtitle="Costos logisticos por pais, operador y modalidad"
      service={shippingRuleService}
      loadOptions={loadOptions}
      initialForm={{ pais: "", operador: "", modalidad: "", costo_base: "", costo_por_kg: "", tiempo_estimado: "", estado: true }}
      required={["pais", "operador", "modalidad", "costo_base", "costo_por_kg", "tiempo_estimado"]}
      columns={[
        { key: "id", label: "ID" },
        { key: "pais_nombre", label: "Pais" },
        { key: "operador", label: "Operador" },
        { key: "modalidad", label: "Modalidad" },
        { key: "costo_base", label: "Base" },
        { key: "costo_por_kg", label: "Kg" },
        { key: "tiempo_estimado", label: "Tiempo" },
        { key: "estado", label: "Estado", render: (row) => row.estado ? "Activo" : "Inactivo" }
      ]}
      fields={[
        { name: "pais", label: "Pais", type: "select", options: (options) => options.countries },
        { name: "operador", label: "Operador" },
        { name: "modalidad", label: "Modalidad" },
        { name: "costo_base", label: "Costo base", type: "number", validate: (value) => !isZeroPositive(value) ? "No puede ser negativo" : "" },
        { name: "costo_por_kg", label: "Costo por kg", type: "number", validate: (value) => !isZeroPositive(value) ? "No puede ser negativo" : "" },
        { name: "tiempo_estimado", label: "Tiempo estimado" }
      ]}
      mapPayload={(form) => ({ ...form, pais: Number(form.pais), costo_base: String(form.costo_base), costo_por_kg: String(form.costo_por_kg) })}
    />
  );
}

export function ExchangeRateHistoryPage() {
  return (
    <CrudPage
      title="Tipo cambio"
      subtitle="Historial de conversiones"
      service={exchangeRateHistoryService}
      loadOptions={loadOptions}
      initialForm={{ moneda_origen: "", moneda_destino: "", tipo_cambio: "" }}
      required={["moneda_origen", "moneda_destino", "tipo_cambio"]}
      canEdit={false}
      canDelete={false}
      columns={[
        { key: "id", label: "ID" },
        { key: "moneda_origen_codigo", label: "Origen" },
        { key: "moneda_destino_codigo", label: "Destino" },
        { key: "tipo_cambio", label: "Cambio" },
        { key: "fecha_vigencia", label: "Fecha" }
      ]}
      fields={[
        { name: "moneda_origen", label: "Moneda origen", type: "select", options: (options) => options.currencies },
        { name: "moneda_destino", label: "Moneda destino", type: "select", options: (options) => options.currencies },
        { name: "tipo_cambio", label: "Tipo cambio", type: "number", validate: (value) => !isPositive(value) ? "Debe ser mayor a cero" : "" }
      ]}
      mapPayload={(form) => ({ ...form, moneda_origen: Number(form.moneda_origen), moneda_destino: Number(form.moneda_destino), tipo_cambio: String(form.tipo_cambio) })}
    />
  );
}
