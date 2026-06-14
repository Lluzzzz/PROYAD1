import { useEffect, useMemo, useState } from "react";
import { categoryService, productService } from "../services/catalogService";
import { cartItemService } from "../services/mainServices";
import { listData, errorMessage } from "../services/api";
import { getRole, getUser } from "../services/authService";

export default function CatalogPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState({ q: "", categoria: "", min: "", max: "", stock: false, sort: "nombre" });
  const role = getRole(getUser());
  useEffect(() => { productService.list().then(d => setProducts(listData(d))).catch(e => setError(errorMessage(e))); categoryService.list().then(d => setCategories(listData(d))).catch(()=>{}); }, []);
  const rows = useMemo(() => products.filter(p => {
    const q = filter.q.toLowerCase();
    const okQ = !q || [p.nombre, p.sku, p.descripcion].some(v => String(v || "").toLowerCase().includes(q));
    const okC = !filter.categoria || String(p.categoria || p.categoria_id) === String(filter.categoria);
    const okMin = !filter.min || Number(p.precio_base || 0) >= Number(filter.min);
    const okMax = !filter.max || Number(p.precio_base || 0) <= Number(filter.max);
    const okS = !filter.stock || Number(p.stock || 0) > 0;
    return okQ && okC && okMin && okMax && okS;
  }).sort((a,b) => String(a[filter.sort] || "").localeCompare(String(b[filter.sort] || ""))), [products, filter]);
  const add = async (p) => { try { await cartItemService.create({ producto: p.id, cantidad: 1 }); alert("Producto agregado"); } catch (e) { setError(errorMessage(e)); } };
  return <section className="page"><h1>Catalogo</h1>{error && <div className="alert">{error}</div>}<div className="filters"><input placeholder="Buscar" value={filter.q} onChange={e=>setFilter({...filter,q:e.target.value})}/><select value={filter.categoria} onChange={e=>setFilter({...filter,categoria:e.target.value})}><option value="">Categoria</option>{categories.map(c=><option value={c.id} key={c.id}>{c.nombre}</option>)}</select><input placeholder="Precio min" value={filter.min} onChange={e=>setFilter({...filter,min:e.target.value})}/><input placeholder="Precio max" value={filter.max} onChange={e=>setFilter({...filter,max:e.target.value})}/><label className="check"><input type="checkbox" checked={filter.stock} onChange={e=>setFilter({...filter,stock:e.target.checked})}/> Stock</label><select value={filter.sort} onChange={e=>setFilter({...filter,sort:e.target.value})}><option value="nombre">Nombre</option><option value="sku">SKU</option><option value="precio_base">Precio</option></select></div><div className="productGrid">{rows.map(p=><div className="productCard" key={p.id}><h3>{p.nombre}</h3><p>{p.descripcion}</p><strong>{p.precio_base}</strong><span>Stock: {p.stock}</span>{role==="CLIENTE" && <button className="primary small" onClick={()=>add(p)}>Agregar</button>}</div>)}</div></section>;
}
