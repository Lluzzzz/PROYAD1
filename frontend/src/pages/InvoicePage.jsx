import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import DataTable from "../components/DataTable.jsx";
import Modal from "../components/Modal.jsx";
import FormField from "../components/FormField.jsx";
import ConfirmBox from "../components/ConfirmBox.jsx";
import { invoiceService } from "../services/billingService";
import { orderService } from "../services/orderService";
import { getErrorMessage } from "../services/errorService";
import { useNotification } from "../context/NotificationContext";
import { getCurrentRole } from "../services/authService";
import { validateRequiredFields } from "../utils/validators";
import { formatDate, formatMoney, normalizeList } from "../utils/formatters";

function InvoicePage() {
  const { notify } = useNotification();
  const rol = getCurrentRole();
  const canManage = rol === "ADMIN";
  const [rows, setRows] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState({ pedido: "", numero: "", monto_total: "0", impuesto: "0", estado: "PENDIENTE" });
  const [errors, setErrors] = useState({});
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  async function loadData() {
    try {
      const [invoicesData, ordersData] = await Promise.all([invoiceService.list(), orderService.list()]);
      setRows(normalizeList(invoicesData));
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
    setForm({ pedido: "", numero: `FAC-${Date.now()}`, monto_total: "0", impuesto: "0", estado: "PENDIENTE" });
    setErrors({});
    setModalOpen(true);
  }

  function openEdit(row) {
    setEditing(row);
    setForm({ pedido: row.pedido || "", numero: row.numero || "", monto_total: row.monto_total || "0", impuesto: row.impuesto || "0", estado: row.estado || "PENDIENTE" });
    setErrors({});
    setModalOpen(true);
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
  }

  function validate() {
    const nextErrors = validateRequiredFields(form, ["pedido", "numero", "estado"]);
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!validate()) {
      notify("warning", "Revisa los datos de la factura");
      return;
    }

    const payload = {
      pedido: Number(form.pedido),
      numero: form.numero,
      monto_total: String(form.monto_total || 0),
      impuesto: String(form.impuesto || 0),
      estado: form.estado
    };

    try {
      if (editing) {
        await invoiceService.update(editing.id, payload);
        notify("success", "Factura actualizada");
      } else {
        await invoiceService.create(payload);
        notify("success", "Factura creada");
      }

      setModalOpen(false);
      loadData();
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  async function confirmDelete() {
    try {
      await invoiceService.remove(deleting.id);
      notify("success", "Factura eliminada");
      setDeleting(null);
      loadData();
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  const orderOptions = orders.map((item) => ({ value: item.id, label: `Pedido ${item.id} - Total ${formatMoney(item.total)}` }));
  const statusOptions = ["PENDIENTE", "EMITIDA", "ANULADA", "REENVIADA"].map((item) => ({ value: item, label: item }));

  const columns = [
    { key: "id", label: "ID" },
    { key: "pedido", label: "Pedido" },
    { key: "numero", label: "Numero" },
    { key: "monto_total", label: "Total", render: (row) => formatMoney(row.monto_total) },
    { key: "impuesto", label: "Impuesto", render: (row) => formatMoney(row.impuesto) },
    { key: "estado", label: "Estado" },
    { key: "fecha_emision", label: "Fecha", render: (row) => formatDate(row.fecha_emision) }
  ];

  return (
    <section>
      <PageHeader
        title="Facturas"
        subtitle="Documentos asociados a pedidos pagados"
        action={
          canManage ? (
            <button className="btn primary" type="button" onClick={openCreate}>
              <Plus size={18} />
              Nueva factura
            </button>
          ) : null
        }
      />
      <DataTable columns={columns} rows={rows} onEdit={canManage ? openEdit : null} onDelete={canManage ? setDeleting : null} />
      {modalOpen && (
        <Modal title={editing ? "Editar factura" : "Crear factura"} onClose={() => setModalOpen(false)}>
          <form className="form-grid two" onSubmit={handleSubmit}>
            <FormField label="Pedido" name="pedido" type="select" value={form.pedido} onChange={handleChange} options={orderOptions} error={errors.pedido} disabled={Boolean(editing)} />
            <FormField label="Numero" name="numero" value={form.numero} onChange={handleChange} error={errors.numero} disabled={Boolean(editing)} />
            <FormField label="Estado" name="estado" type="select" value={form.estado} onChange={handleChange} options={statusOptions} error={errors.estado} />
            <button className="btn primary full" type="submit">
              Guardar
            </button>
          </form>
        </Modal>
      )}
      {deleting && (
        <Modal title="Confirmar eliminacion" onClose={() => setDeleting(null)}>
          <ConfirmBox message={`Eliminar factura ${deleting.numero}?`} onConfirm={confirmDelete} onCancel={() => setDeleting(null)} />
        </Modal>
      )}
    </section>
  );
}

export default InvoicePage;
