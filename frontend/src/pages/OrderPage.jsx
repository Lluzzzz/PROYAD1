import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import DataTable from "../components/DataTable.jsx";
import Modal from "../components/Modal.jsx";
import FormField from "../components/FormField.jsx";
import ConfirmBox from "../components/ConfirmBox.jsx";
import { currencyService, productService } from "../services/catalogService";
import { orderService } from "../services/orderService";
import { getErrorMessage } from "../services/errorService";
import { useNotification } from "../context/NotificationContext";
import { getCurrentRole } from "../services/authService";
import { isPositiveInteger, isZeroOrPositiveNumber, validateRequiredFields } from "../utils/validators";
import { formatDate, formatMoney, normalizeList } from "../utils/formatters";

function OrderPage() {
  const { notify } = useNotification();
  const rol = getCurrentRole();
  const canDelete = rol === "ADMIN";
  const [rows, setRows] = useState([]);
  const [currencies, setCurrencies] = useState([]);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ moneda: "", costo_envio: "0", detalles: [{ producto: "", cantidad: "1" }] });
  const [errors, setErrors] = useState({});
  const [deleting, setDeleting] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  async function loadData() {
    try {
      const [ordersData, currenciesData, productsData] = await Promise.all([orderService.list(), currencyService.list(), productService.list()]);
      setRows(normalizeList(ordersData));
      setCurrencies(normalizeList(currenciesData));
      setProducts(normalizeList(productsData));
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function openCreate() {
    setForm({ moneda: "", costo_envio: "0", detalles: [{ producto: "", cantidad: "1" }] });
    setErrors({});
    setModalOpen(true);
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
  }

  function handleDetailChange(index, field, value) {
    setForm((current) => {
      const nextDetails = current.detalles.map((item, itemIndex) => (itemIndex === index ? { ...item, [field]: value } : item));
      return { ...current, detalles: nextDetails };
    });
  }

  function addDetail() {
    setForm((current) => ({ ...current, detalles: [...current.detalles, { producto: "", cantidad: "1" }] }));
  }

  function removeDetail(index) {
    setForm((current) => {
      if (current.detalles.length === 1) {
        return current;
      }

      return { ...current, detalles: current.detalles.filter((_, itemIndex) => itemIndex !== index) };
    });
  }

  function validate() {
    const nextErrors = validateRequiredFields(form, ["moneda", "costo_envio"]);

    if (!nextErrors.costo_envio && !isZeroOrPositiveNumber(form.costo_envio)) {
      nextErrors.costo_envio = "No puede ser negativo";
    }

    form.detalles.forEach((item, index) => {
      if (!item.producto) {
        nextErrors[`producto_${index}`] = "Seleccione producto";
      }

      if (!isPositiveInteger(Number(item.cantidad))) {
        nextErrors[`cantidad_${index}`] = "Cantidad invalida";
      }
    });

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!validate()) {
      notify("warning", "Revisa los datos del pedido");
      return;
    }

    const payload = {
      moneda: Number(form.moneda),
      costo_envio: String(form.costo_envio),
      detalles: form.detalles.map((item) => ({
        producto: Number(item.producto),
        cantidad: Number(item.cantidad)
      }))
    };

    try {
      await orderService.create(payload);
      notify("success", "Pedido creado");
      setModalOpen(false);
      loadData();
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  async function confirmDelete() {
    try {
      await orderService.remove(deleting.id);
      notify("success", "Pedido eliminado");
      setDeleting(null);
      loadData();
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  const currencyOptions = currencies.map((item) => ({ value: item.id, label: `${item.codigo} - ${item.nombre}` }));
  const productOptions = products.filter((item) => item.estado).map((item) => ({ value: item.id, label: `${item.nombre} - Stock ${item.stock}` }));

  const columns = [
    { key: "id", label: "ID" },
    { key: "estado", label: "Estado" },
    { key: "subtotal", label: "Subtotal", render: (row) => formatMoney(row.subtotal) },
    { key: "costo_envio", label: "Envio", render: (row) => formatMoney(row.costo_envio) },
    { key: "impuesto", label: "Impuesto", render: (row) => formatMoney(row.impuesto) },
    { key: "total", label: "Total", render: (row) => formatMoney(row.total) },
    { key: "fecha_creacion", label: "Fecha", render: (row) => formatDate(row.fecha_creacion) }
  ];

  return (
    <section>
      <PageHeader
        title="Pedidos"
        subtitle="Gestion de compras internacionales"
        action={
          rol !== "LOGISTICA" ? (
            <button className="btn primary" type="button" onClick={openCreate}>
              <Plus size={18} />
              Nuevo pedido
            </button>
          ) : null
        }
      />
      <DataTable columns={columns} rows={rows} onDelete={canDelete ? setDeleting : null} />
      {modalOpen && (
        <Modal title="Crear pedido" onClose={() => setModalOpen(false)}>
          <form className="form-grid" onSubmit={handleSubmit}>
            <FormField label="Moneda" name="moneda" type="select" value={form.moneda} onChange={handleChange} options={currencyOptions} error={errors.moneda} />
            <FormField label="Costo envio" name="costo_envio" type="number" value={form.costo_envio} onChange={handleChange} error={errors.costo_envio} />
            <div className="detail-box">
              <div className="detail-header">
                <strong>Productos del pedido</strong>
                <button className="btn ghost" type="button" onClick={addDetail}>
                  Agregar
                </button>
              </div>
              {form.detalles.map((item, index) => (
                <div className="detail-row" key={index}>
                  <FormField label="Producto" name={`producto_${index}`} type="select" value={item.producto} onChange={(event) => handleDetailChange(index, "producto", event.target.value)} options={productOptions} error={errors[`producto_${index}`]} />
                  <FormField label="Cantidad" name={`cantidad_${index}`} type="number" value={item.cantidad} onChange={(event) => handleDetailChange(index, "cantidad", event.target.value)} error={errors[`cantidad_${index}`]} />
                  <button className="btn danger small" type="button" onClick={() => removeDetail(index)}>
                    Quitar
                  </button>
                </div>
              ))}
            </div>
            <button className="btn primary full" type="submit">
              Guardar pedido
            </button>
          </form>
        </Modal>
      )}
      {deleting && (
        <Modal title="Confirmar eliminacion" onClose={() => setDeleting(null)}>
          <ConfirmBox message={`Eliminar pedido ${deleting.id}?`} onConfirm={confirmDelete} onCancel={() => setDeleting(null)} />
        </Modal>
      )}
    </section>
  );
}

export default OrderPage;
