import { useEffect, useMemo, useState } from "react";
import PageHeader from "../components/PageHeader.jsx";
import DataTable from "../components/DataTable.jsx";
import FormField from "../components/FormField.jsx";
import { addressService, checkout, clearCart, getMyCart, removeCartItem, setCartCurrency, updateCartItem } from "../services/orderService";
import { currencyService, shippingRuleService } from "../services/catalogService";
import { getErrorMessage } from "../services/errorService";
import { useToast } from "../context/ToastContext.jsx";
import { formatMoney, normalizeList } from "../utils/formatters";

function CartPage() {
  const { notify } = useToast();
  const [cart, setCart] = useState({ items: [] });
  const [currencies, setCurrencies] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [shippingRules, setShippingRules] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ direccion: "", moneda: "", regla_envio: "" });

  function cartItems(data) {
    return normalizeList(data?.items || data?.detalles || []);
  }

  async function load() {
    try {
      setLoading(true);
      const [cartData, currencyData, addressData, shippingData] = await Promise.all([
        getMyCart(), currencyService.list(), addressService.list(), shippingRuleService.list()
      ]);
      const nextCart = { ...cartData, items: cartItems(cartData) };
      setCart(nextCart);
      setCurrencies(normalizeList(currencyData));
      setAddresses(normalizeList(addressData));
      setShippingRules(normalizeList(shippingData));
      setForm((current) => ({
        ...current,
        moneda: current.moneda || nextCart.moneda || nextCart.moneda_id || currencyData?.results?.[0]?.id || normalizeList(currencyData)[0]?.id || ""
      }));
    } catch (error) {
      notify("error", getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function changeCurrency(event) {
    const value = event.target.value;
    setForm((current) => ({ ...current, moneda: value }));
    try {
      await setCartCurrency(Number(value));
      load();
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  async function changeQuantity(row, value) {
    const cantidad = Math.max(1, Number(value || 1));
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
      await clearCart(cart.id);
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
    if ((cart.items || []).length === 0) {
      notify("warning", "Agrega productos al carrito antes de confirmar");
      return;
    }

    try {
      await checkout({
        direccion: Number(form.direccion),
        moneda: Number(form.moneda),
        regla_envio: form.regla_envio ? Number(form.regla_envio) : null
      });
      notify("success", "Pedido creado correctamente");
      setForm({ direccion: "", moneda: form.moneda, regla_envio: "" });
      load();
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  const currencyOptions = currencies.map((item) => ({ value: item.id, label: item.codigo || item.nombre }));
  const addressOptions = addresses.map((item) => ({ value: item.id, label: `${item.pais_nombre || item.pais || "Pais"} - ${item.ciudad || "Ciudad"} - ${item.direccion || item.address || "Direccion"}` }));
  const shippingOptions = shippingRules.map((item) => ({ value: item.id, label: `${item.pais_nombre || item.pais || "Pais"} - ${item.operador || "Operador"} - ${item.modalidad || "Modalidad"}` }));

  const total = useMemo(() => {
    if (cart.total) return cart.total;
    if (cart.subtotal) return cart.subtotal;
    return (cart.items || []).reduce((sum, item) => sum + Number(item.subtotal || item.precio_unitario * item.cantidad || 0), 0);
  }, [cart]);

  const columns = [
    { key: "producto_nombre", label: "Producto", render: (row) => row.producto_nombre || row.producto?.nombre || row.nombre || `Producto ${row.producto}` },
    { key: "cantidad", label: "Cantidad", render: (row) => <input className="small-input" type="number" min="1" value={row.cantidad || 1} onChange={(event) => changeQuantity(row, event.target.value)} /> },
    { key: "precio_unitario", label: "Precio", render: (row) => formatMoney(row.precio_unitario || row.producto?.precio_base) },
    { key: "subtotal", label: "Subtotal", render: (row) => formatMoney(row.subtotal || Number(row.precio_unitario || 0) * Number(row.cantidad || 1)) }
  ];

  return (
    <section>
      <PageHeader title="Carrito" subtitle="Productos seleccionados para checkout" action={<button type="button" className="btn ghost" onClick={clear}>Vaciar</button>} />
      <div className="checkout-card">
        <FormField label="Moneda" name="moneda" type="select" value={form.moneda} onChange={changeCurrency} options={currencyOptions} />
        <FormField label="Direccion" name="direccion" type="select" value={form.direccion} onChange={(event) => setForm((current) => ({ ...current, direccion: event.target.value }))} options={addressOptions} />
        <FormField label="Regla envio" name="regla_envio" type="select" value={form.regla_envio} onChange={(event) => setForm((current) => ({ ...current, regla_envio: event.target.value }))} options={shippingOptions} />
        <button type="button" className="btn primary" onClick={confirmCheckout} disabled={loading}>Confirmar checkout</button>
      </div>
      <DataTable columns={columns} rows={cart.items || []} onDelete={remove} />
      <div className="total-card">
        <span>Total estimado</span>
        <strong>{formatMoney(total)}</strong>
      </div>
    </section>
  );
}

export default CartPage;
