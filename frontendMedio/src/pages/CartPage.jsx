import { useEffect, useState } from "react";
import { addressService, cartService, cartItemService, checkout } from "../services/mainServices";
import { currencyService, shippingRuleService } from "../services/catalogService";
import { listData, errorMessage } from "../services/api";
import DataTable from "../components/DataTable";

export default function CartPage() {
  const [cart, setCart] = useState({ items: [] });
  const [addresses, setAddresses] = useState([]);
  const [currencies, setCurrencies] = useState([]);
  const [rules, setRules] = useState([]);
  const [form, setForm] = useState({ direccion: "", moneda: "", regla_envio: "" });
  const [error, setError] = useState("");
  const load = async () => {
    try {
      setCart(await cartService.list());
      setAddresses(listData(await addressService.list()));
      setCurrencies(listData(await currencyService.list()));
      setRules(listData(await shippingRuleService.list()));
    } catch (e) { setError(errorMessage(e)); }
  };
  useEffect(() => { load(); }, []);
  const confirm = async () => { try { await checkout(form); alert("Checkout realizado"); await load(); } catch (e) { setError(errorMessage(e)); } };
  const remove = async (row) => { try { await cartItemService.remove(row.id); await load(); } catch (e) { setError(errorMessage(e)); } };
  const items = listData(cart.items || cart.results || []);
  return <section className="page"><h1>Carrito</h1>{error && <div className="alert">{error}</div>}<div className="formCard"><label>Moneda<select value={form.moneda} onChange={e=>setForm({...form,moneda:e.target.value})}><option value="">Seleccione</option>{currencies.map(x=><option key={x.id} value={x.id}>{x.codigo} {x.nombre}</option>)}</select></label><label>Direccion<select value={form.direccion} onChange={e=>setForm({...form,direccion:e.target.value})}><option value="">Seleccione</option>{addresses.map(x=><option key={x.id} value={x.id}>{x.ciudad} {x.direccion}</option>)}</select></label><label>Regla envio<select value={form.regla_envio} onChange={e=>setForm({...form,regla_envio:e.target.value})}><option value="">Seleccione</option>{rules.map(x=><option key={x.id} value={x.id}>{x.operador} {x.modalidad}</option>)}</select></label><button className="primary" onClick={confirm}>Confirmar checkout</button></div><DataTable rows={items} columns={["id","producto_nombre","cantidad","precio_unitario","subtotal"]} onDelete={remove}/><div className="totalBox"><span>Subtotal</span><strong>{cart.subtotal || 0}</strong></div></section>;
}
