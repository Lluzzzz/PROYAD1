import { useEffect, useState } from "react";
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
  const [form, setForm] = useState({ direccion: "", moneda: "", regla_envio: "" });

  async function load() {
    try {
      const [cartData, currencyData, addressData, shippingData] = await Promise.all([
        getMyCart(), currencyService.list(), addressService.list(), shippingRuleService.list()
      ]);
      setCart(cartData);
      setCurrencies(normalizeList(currencyData));
      setAddresses(normalizeList(addressData));
      setShippingRules(normalizeList(shippingData));
      setForm((current) => ({ ...current, moneda: current.moneda || cartData.moneda || "" }));
    } catch (error) {
      notify("error", getErrorMessage(error));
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
    try {
      await updateCartItem(row.id, Number(value));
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
      await clearCart();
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

  const currencyOptions = currencies.map((item) => ({ value: item.id, label: item.codigo }));
  const addressOptions = addresses.map((item) => ({ value: item.id, label: `${item.pais} - ${item.ciudad} - ${item.direccion}` }));
  const shippingOptions = shippingRules.map((item) => ({ value: item.id, label: `${item.pais_nombre} - ${item.operador} - ${item.modalidad}` }));

  const columns = [
    { key: "producto_nombre", label: "Producto" },
    { key: "cantidad", label: "Cantidad", render: (row) => <input className="small-input" type="number" min="1" value={row.cantidad} onChange={(event) => changeQuantity(row, event.target.value)} /> },
    { key: "precio_unitario", label: "Precio", render: (row) => formatMoney(row.precio_unitario) },
    { key: "subtotal", label: "Subtotal", render: (row) => formatMoney(row.subtotal) }
  ];

  return (
    <section>
      <PageHeader title="Carrito" subtitle="Productos seleccionados para checkout" action={<button type="button" className="btn ghost" onClick={clear}>Vaciar</button>} />
      <div className="checkout-card">
        <FormField label="Moneda" name="moneda" type="select" value={form.moneda} onChange={changeCurrency} options={currencyOptions} />
        <FormField label="Direccion" name="direccion" type="select" value={form.direccion} onChange={(event) => setForm((current) => ({ ...current, direccion: event.target.value }))} options={addressOptions} />
        <FormField label="Regla envio" name="regla_envio" type="select" value={form.regla_envio} onChange={(event) => setForm((current) => ({ ...current, regla_envio: event.target.value }))} options={shippingOptions} />
        <button type="button" className="btn primary" onClick={confirmCheckout}>Confirmar checkout</button>
      </div>
      <DataTable columns={columns} rows={cart.items || []} onDelete={remove} />
      <div className="total-card">
        <span>Subtotal</span>
        <strong>{formatMoney(cart.subtotal)}</strong>
      </div>
    </section>
  );
}

export default CartPage;
