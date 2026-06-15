import { useEffect, useMemo, useState } from "react";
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
  const [filters, setFilters] = useState({ q: "", categoria: "", disponible: "", precio_min: "", precio_max: "", orden: "nombre" });

  async function load() {
    try {
      const params = {};
      if (filters.q) params.search = filters.q;
      if (filters.categoria) params.categoria = filters.categoria;
      if (filters.disponible) params.disponible = filters.disponible;
      if (filters.precio_min) params.precio_min = filters.precio_min;
      if (filters.precio_max) params.precio_max = filters.precio_max;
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

  const visibleRows = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    return rows.filter((item) => {
      const text = `${item.nombre || ""} ${item.sku || ""} ${item.descripcion || ""}`.toLowerCase();
      const price = Number(item.precio_convertido || item.precio_base || 0);
      const okQ = !q || text.includes(q);
      const okCat = !filters.categoria || String(item.categoria || item.categoria_id) === String(filters.categoria);
      const okStock = !filters.disponible || Number(item.stock || 0) > 0;
      const okMin = !filters.precio_min || price >= Number(filters.precio_min);
      const okMax = !filters.precio_max || price <= Number(filters.precio_max);
      return okQ && okCat && okStock && okMin && okMax;
    }).sort((a, b) => {
      if (filters.orden === "precio_asc") return Number(a.precio_base || 0) - Number(b.precio_base || 0);
      if (filters.orden === "precio_desc") return Number(b.precio_base || 0) - Number(a.precio_base || 0);
      if (filters.orden === "stock") return Number(b.stock || 0) - Number(a.stock || 0);
      return String(a.nombre || "").localeCompare(String(b.nombre || ""));
    });
  }, [rows, filters]);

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
        <FormField label="Buscar" name="q" value={filters.q} onChange={change} placeholder="Nombre, SKU o descripcion" />
        <FormField label="Categoria" name="categoria" type="select" value={filters.categoria} onChange={change} options={toOptions(categories, "id", "nombre")} />
        <FormField label="Disponible" name="disponible" type="select" value={filters.disponible} onChange={change} options={[{ value: "true", label: "Con stock" }]} />
        <FormField label="Precio minimo" name="precio_min" type="number" value={filters.precio_min} onChange={change} />
        <FormField label="Precio maximo" name="precio_max" type="number" value={filters.precio_max} onChange={change} />
        <FormField label="Orden" name="orden" type="select" value={filters.orden} onChange={change} options={[{ value: "nombre", label: "Nombre" }, { value: "precio_asc", label: "Precio menor" }, { value: "precio_desc", label: "Precio mayor" }, { value: "stock", label: "Mayor stock" }]} />
        <button type="button" className="btn primary" onClick={load}>Filtrar</button>
      </div>
      <div className="product-grid">
        {visibleRows.map((item) => (
          <article className="product-card" key={item.id}>
            <div className="product-image">{item.sku}</div>
            <h3>{item.nombre}</h3>
            <p>{item.descripcion}</p>
            <div className="product-meta"><span>{item.categoria_nombre || "Categoria"}</span><span>Stock: {item.stock}</span></div>
            <strong>{formatMoney(item.precio_convertido || item.precio_base)}</strong>
            {rol === "CLIENTE" && <button type="button" className="btn primary full" onClick={() => add(item)} disabled={Number(item.stock) <= 0}><ShoppingCart size={18} />Agregar</button>}
          </article>
        ))}
      </div>
    </section>
  );
}

export default ProductCatalogPage;
