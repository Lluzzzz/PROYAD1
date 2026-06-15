import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import DataTable from "../components/DataTable.jsx";
import FormField from "../components/FormField.jsx";
import { addressService, checkout, clearCart, getMyCart, removeCartItem, updateCartItem } from "../services/orderService";
import { currencyService, shippingRuleService } from "../services/catalogService";
import { getErrorMessage } from "../services/errorService";
import { useToast } from "../context/ToastContext.jsx";
import { formatMoney, normalizeList, toOptions } from "../utils/formatters";

function getItems(cart) {
  return normalizeList(cart?.items || cart?.detalles || cart?.cart_items || []);
}

function CartPage() {
  const { notify } = useToast();
  const [cart, setCart] = useState({ items: [] });
  const [currencies, setCurrencies] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [shippingRules, setShippingRules] = useState([]);
  const [form, setForm] = useState({ direccion: "", moneda: "", regla_envio: "" });

  async function load() {
    try {
      const [cartData, currencyData, addressData, shippingData] = await Promise.all([
        getMyCart(), currencyService.list(), addressService.list(), shippingRuleService.list()
      ]);
      setCart(cartData || { items: [] });
      const nextCurrencies = normalizeList(currencyData);
      const nextAddresses = normalizeList(addressData);
      const nextShipping = normalizeList(shippingData);
      setCurrencies(nextCurrencies);
      setAddresses(nextAddresses);
      setShippingRules(nextShipping);
      setForm((current) => ({
        ...current,
        moneda: current.moneda || cartData?.moneda || nextCurrencies[0]?.id || "",
        direccion: current.direccion || nextAddresses[0]?.id || "",
        regla_envio: current.regla_envio || nextShipping[0]?.id || ""
      }));
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  useEffect(() => { load(); }, []);

  function change(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function changeQuantity(row, value) {
    const cantidad = Number(value);
    if (cantidad <= 0) return;
    try {
      await updateCartItem(row.id, cantidad);
      load();
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  async function remove(row) {
    try {
      await removeCartItem(row.id);
      notify("success", "Producto eliminado");
      load();
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  async function clear() {
    try {
      await clearCart(items);
      notify("success", "Carrito vaciado");
      load();
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  async function confirmCheckout() {
    if (!form.direccion || !form.moneda) {
      notify("warning", "Selecciona direccion y moneda");
      return;
    }
    if (items.length === 0) {
      notify("warning", "El carrito esta vacio");
      return;
    }
    try {
      await checkout({ direccion: Number(form.direccion), moneda: Number(form.moneda), regla_envio: form.regla_envio ? Number(form.regla_envio) : null });
      notify("success", "Pedido creado correctamente");
      setForm((current) => ({ direccion: "", moneda: current.moneda, regla_envio: "" }));
      load();
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  const items = getItems(cart);
  const subtotal = items.reduce((sum, item) => sum + Number(item.subtotal || item.producto_precio || item.precio_unitario || 0) * (item.subtotal ? 1 : Number(item.cantidad || 1)), 0);
  const selectedShipping = shippingRules.find((item) => String(item.id) === String(form.regla_envio));
  const envio = Number(selectedShipping?.costo_base || selectedShipping?.costo || 0);
  const total = Number(cart.total || cart.total_estimado || subtotal + envio);

  const columns = [
    { key: "producto_nombre", label: "Producto", render: (row) => row.producto_nombre || row.producto?.nombre || row.producto || "Producto" },
    { key: "cantidad", label: "Cantidad", render: (row) => <input className="small-input" type="number" min="1" value={row.cantidad} onChange={(event) => changeQuantity(row, event.target.value)} /> },
    { key: "precio_unitario", label: "Precio", render: (row) => formatMoney(row.precio_unitario || row.producto_precio || row.producto?.precio_base) },
    { key: "subtotal", label: "Subtotal", render: (row) => formatMoney(row.subtotal || Number(row.cantidad || 1) * Number(row.precio_unitario || row.producto_precio || row.producto?.precio_base || 0)) }
  ];

  return (
    <section>
      <PageHeader title="Carrito" subtitle="Productos seleccionados para compra" action={items.length > 0 ? <button className="btn ghost" onClick={clear}><Trash2 size={18} />Vaciar</button> : null} />
      <DataTable columns={columns} rows={items} actions={(row) => <button className="icon-button delete" onClick={() => remove(row)}><Trash2 size={16} /></button>} />
      <div className="checkout-card">
        <FormField label="Direccion" name="direccion" type="select" value={form.direccion} onChange={change} options={addresses.map((item) => ({ value: item.id, label: `${item.pais} - ${item.ciudad} - ${item.direccion}` }))} />
        <FormField label="Moneda" name="moneda" type="select" value={form.moneda} onChange={change} options={toOptions(currencies, "id", (item) => `${item.codigo} - ${item.nombre}`)} />
        <FormField label="Regla de envio" name="regla_envio" type="select" value={form.regla_envio} onChange={change} options={shippingRules.map((item) => ({ value: item.id, label: `${item.operador || "Operador"} - ${item.modalidad || "Estandar"}` }))} />
        <button type="button" className="btn primary" onClick={confirmCheckout}>Confirmar pedido</button>
      </div>
      <div className="total-card"><span>Subtotal</span><strong>{formatMoney(subtotal)}</strong><span>Envio</span><strong>{formatMoney(envio)}</strong><span>Total</span><strong>{formatMoney(total)}</strong></div>
    </section>
  );
}

export default CartPage;
