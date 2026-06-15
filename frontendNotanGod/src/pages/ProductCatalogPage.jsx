import { useEffect, useState } from "react";
import { ShoppingCart } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import FormField from "../components/FormField.jsx";
import { categoryService, productService } from "../services/catalogService";
import { addCartItem } from "../services/orderService";
import { getErrorMessage } from "../services/errorService";
import { useToast } from "../context/ToastContext.jsx";
import { usePreferences } from "../context/PreferenceContext";
import { formatMoney, normalizeList, toOptions } from "../utils/formatters";
import { getCurrentRole } from "../services/authService";

function ProductCatalogPage() {
  const { notify } = useToast();
  const { currency } = usePreferences();
  const rol = getCurrentRole();
  const [rows, setRows] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({ nombre: "", categoria: "", disponible: "", precio_min: "", precio_max: "" });

  async function load() {
    try {
      const params = { ...filters };
      Object.keys(params).forEach((key) => { if (!params[key]) delete params[key]; });
      if (currency) params.moneda = currency;
      const [productData, categoryData] = await Promise.all([productService.list(params), categoryService.list()]);
      setRows(normalizeList(productData));
      setCategories(normalizeList(categoryData));
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  useEffect(() => { load(); }, [currency]);

  function change(event) {
    const { name, value } = event.target;
    setFilters((current) => ({ ...current, [name]: value }));
  }

  async function add(product) {
    try {
      await addCartItem(product.id, 1);
      notify("success", "Producto agregado al carrito");
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  return (
    <section>
      <PageHeader title="Catalogo internacional" subtitle="Productos disponibles con filtros, moneda y stock" />
      <div className="filter-card">
        <FormField label="Nombre" name="nombre" value={filters.nombre} onChange={change} />
        <FormField label="Categoria" name="categoria" type="select" value={filters.categoria} onChange={change} options={toOptions(categories, "id", "nombre")} />
        <FormField label="Disponible" name="disponible" type="select" value={filters.disponible} onChange={change} options={[{ value: "true", label: "Con stock" }]} />
        <FormField label="Precio minimo" name="precio_min" type="number" value={filters.precio_min} onChange={change} />
        <FormField label="Precio maximo" name="precio_max" type="number" value={filters.precio_max} onChange={change} />
        <button type="button" className="btn primary" onClick={load}>Filtrar</button>
      </div>
      <div className="product-grid">
        {rows.map((item) => (
          <article className="product-card" key={item.id}>
            <div className="product-image">{item.sku}</div>
            <h3>{item.nombre}</h3>
            <p>{item.descripcion}</p>
            <div className="product-meta">
              <span>{item.categoria_nombre}</span>
              <span>Stock: {item.stock}</span>
            </div>
            <strong>{formatMoney(item.precio_convertido || item.precio_base)}</strong>
            {rol === "CLIENTE" && (
              <button type="button" className="btn primary full" onClick={() => add(item)} disabled={Number(item.stock) <= 0}>
                <ShoppingCart size={18} />
                Agregar
              </button>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}

export default ProductCatalogPage;
