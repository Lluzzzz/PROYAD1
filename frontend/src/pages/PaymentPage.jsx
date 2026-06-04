import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import DataTable from "../components/DataTable.jsx";
import Modal from "../components/Modal.jsx";
import FormField from "../components/FormField.jsx";
import ConfirmBox from "../components/ConfirmBox.jsx";
import { orderService } from "../services/orderService";
import { paymentService } from "../services/paymentService";
import { getErrorMessage } from "../services/errorService";
import { useNotification } from "../context/NotificationContext";
import { getCurrentRole } from "../services/authService";
import { isPositiveNumber, validateRequiredFields } from "../utils/validators";
import { formatDate, formatMoney, normalizeList } from "../utils/formatters";

function PaymentPage() {
  const { notify } = useNotification();
  const rol = getCurrentRole();
  const canManage = rol === "ADMIN";
  const [rows, setRows] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState({ pedido: "", metodo: "Tarjeta", monto: "", moneda: "BOB", token_transaccion: "", estado: "PENDIENTE" });
  const [errors, setErrors] = useState({});
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  async function loadData() {
    try {
      const [paymentsData, ordersData] = await Promise.all([paymentService.list(), orderService.list()]);
      setRows(normalizeList(paymentsData));
      setOrders(normalizeList(ordersData));
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function openCreate() {
    setEditing(null);
    setForm({ pedido: "", metodo: "Tarjeta", monto: "", moneda: "BOB", token_transaccion: `TX-${Date.now()}`, estado: "PENDIENTE" });
    setErrors({});
    setModalOpen(true);
  }

  function openEdit(row) {
    setEditing(row);
    setForm({ pedido: row.pedido || "", metodo: row.metodo || "", monto: row.monto || "", moneda: row.moneda || "", token_transaccion: row.token_transaccion || "", estado: row.estado || "PENDIENTE" });
    setErrors({});
    setModalOpen(true);
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
  }

  function validate() {
    const nextErrors = validateRequiredFields(form, ["pedido", "metodo", "monto", "moneda", "token_transaccion", "estado"]);

    if (!nextErrors.monto && !isPositiveNumber(form.monto)) {
      nextErrors.monto = "Debe ser mayor a cero";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!validate()) {
      notify("warning", "Revisa los datos del pago");
      return;
    }

    const payload = { ...form, pedido: Number(form.pedido), monto: String(form.monto) };

    try {
      if (editing) {
        await paymentService.update(editing.id, payload);
        notify("success", "Pago actualizado");
      } else {
        await paymentService.create(payload);
        notify("success", "Pago creado");
      }

      setModalOpen(false);
      loadData();
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  async function confirmDelete() {
    try {
      await paymentService.remove(deleting.id);
      notify("success", "Pago eliminado");
      setDeleting(null);
      loadData();
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  const orderOptions = orders.map((item) => ({ value: item.id, label: `Pedido ${item.id} - Total ${formatMoney(item.total)}` }));
  const statusOptions = ["PENDIENTE", "APROBADO", "RECHAZADO", "VENCIDO", "EN_REVISION", "REEMBOLSADO"].map((item) => ({ value: item, label: item }));

  const columns = [
    { key: "id", label: "ID" },
    { key: "pedido", label: "Pedido" },
    { key: "metodo", label: "Metodo" },
    { key: "monto", label: "Monto", render: (row) => formatMoney(row.monto) },
    { key: "moneda", label: "Moneda" },
    { key: "estado", label: "Estado" },
    { key: "fecha_pago", label: "Fecha", render: (row) => formatDate(row.fecha_pago) }
  ];

  return (
    <section>
      <PageHeader
        title="Pagos"
        subtitle="Registro de transacciones internacionales"
        action={
          <button className="btn primary" type="button" onClick={openCreate}>
            <Plus size={18} />
            Nuevo pago
          </button>
        }
      />
      <DataTable columns={columns} rows={rows} onEdit={canManage ? openEdit : null} onDelete={canManage ? setDeleting : null} />
      {modalOpen && (
        <Modal title={editing ? "Editar pago" : "Crear pago"} onClose={() => setModalOpen(false)}>
          <form className="form-grid two" onSubmit={handleSubmit}>
            <FormField label="Pedido" name="pedido" type="select" value={form.pedido} onChange={handleChange} options={orderOptions} error={errors.pedido} disabled={Boolean(editing)} />
            <FormField label="Metodo" name="metodo" value={form.metodo} onChange={handleChange} error={errors.metodo} />
            <FormField label="Monto" name="monto" type="number" value={form.monto} onChange={handleChange} error={errors.monto} />
            <FormField label="Moneda" name="moneda" value={form.moneda} onChange={handleChange} error={errors.moneda} />
            <FormField label="Token transaccion" name="token_transaccion" value={form.token_transaccion} onChange={handleChange} error={errors.token_transaccion} disabled={Boolean(editing)} />
            <FormField label="Estado" name="estado" type="select" value={form.estado} onChange={handleChange} options={statusOptions} error={errors.estado} />
            <button className="btn primary full" type="submit">
              Guardar
            </button>
          </form>
        </Modal>
      )}
      {deleting && (
        <Modal title="Confirmar eliminacion" onClose={() => setDeleting(null)}>
          <ConfirmBox message={`Eliminar pago ${deleting.id}?`} onConfirm={confirmDelete} onCancel={() => setDeleting(null)} />
        </Modal>
      )}
    </section>
  );
}

export default PaymentPage;
