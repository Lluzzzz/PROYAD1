import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import DataTable from "../components/DataTable.jsx";
import Modal from "../components/Modal.jsx";
import FormField from "../components/FormField.jsx";
import ConfirmBox from "../components/ConfirmBox.jsx";
import { orderService } from "../services/orderService";
import { shippingService } from "../services/shippingService";
import { getErrorMessage } from "../services/errorService";
import { useNotification } from "../context/NotificationContext";
import { getCurrentRole } from "../services/authService";
import { isZeroOrPositiveNumber, validateRequiredFields } from "../utils/validators";
import { formatDate, formatMoney, normalizeList } from "../utils/formatters";

function ShippingPage() {
  const { notify } = useNotification();
  const rol = getCurrentRole();
  const canManage = rol === "ADMIN" || rol === "LOGISTICA";
  const canDelete = rol === "ADMIN";
  const [rows, setRows] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState({ pedido: "", operador: "", tracking: "", pais_destino: "", costo: "", estado: "SIN_GUIA" });
  const [errors, setErrors] = useState({});
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  async function loadData() {
    try {
      const [shippingsData, ordersData] = await Promise.all([shippingService.list(), orderService.list()]);
      setRows(normalizeList(shippingsData));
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
    setForm({ pedido: "", operador: "", tracking: `TRK-${Date.now()}`, pais_destino: "", costo: "0", estado: "SIN_GUIA" });
    setErrors({});
    setModalOpen(true);
  }

  function openEdit(row) {
    setEditing(row);
    setForm({ pedido: row.pedido || "", operador: row.operador || "", tracking: row.tracking || "", pais_destino: row.pais_destino || "", costo: row.costo || "", estado: row.estado || "SIN_GUIA" });
    setErrors({});
    setModalOpen(true);
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
  }

  function validate() {
    const nextErrors = validateRequiredFields(form, ["pedido", "operador", "tracking", "pais_destino", "costo", "estado"]);

    if (!nextErrors.costo && !isZeroOrPositiveNumber(form.costo)) {
      nextErrors.costo = "No puede ser negativo";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!validate()) {
      notify("warning", "Revisa los datos del envio");
      return;
    }

    const payload = { ...form, pedido: Number(form.pedido), costo: String(form.costo) };

    try {
      if (editing) {
        await shippingService.update(editing.id, payload);
        notify("success", "Envio actualizado");
      } else {
        await shippingService.create(payload);
        notify("success", "Envio creado");
      }

      setModalOpen(false);
      loadData();
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  async function confirmDelete() {
    try {
      await shippingService.remove(deleting.id);
      notify("success", "Envio eliminado");
      setDeleting(null);
      loadData();
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  const orderOptions = orders.map((item) => ({ value: item.id, label: `Pedido ${item.id} - ${item.estado}` }));
  const statusOptions = ["SIN_GUIA", "PREPARADO", "DESPACHADO", "EN_TRANSITO", "RETENIDO", "ENTREGADO", "DEVUELTO"].map((item) => ({ value: item, label: item }));

  const columns = [
    { key: "id", label: "ID" },
    { key: "pedido", label: "Pedido" },
    { key: "operador", label: "Operador" },
    { key: "tracking", label: "Tracking" },
    { key: "pais_destino", label: "Pais" },
    { key: "costo", label: "Costo", render: (row) => formatMoney(row.costo) },
    { key: "estado", label: "Estado" },
    { key: "fecha_creacion", label: "Fecha", render: (row) => formatDate(row.fecha_creacion) }
  ];

  return (
    <section>
      <PageHeader
        title="Envios"
        subtitle="Seguimiento logistico internacional"
        action={
          canManage ? (
            <button className="btn primary" type="button" onClick={openCreate}>
              <Plus size={18} />
              Nuevo envio
            </button>
          ) : null
        }
      />
      <DataTable columns={columns} rows={rows} onEdit={canManage ? openEdit : null} onDelete={canDelete ? setDeleting : null} />
      {modalOpen && (
        <Modal title={editing ? "Editar envio" : "Crear envio"} onClose={() => setModalOpen(false)}>
          <form className="form-grid two" onSubmit={handleSubmit}>
            <FormField label="Pedido" name="pedido" type="select" value={form.pedido} onChange={handleChange} options={orderOptions} error={errors.pedido} disabled={Boolean(editing)} />
            <FormField label="Operador" name="operador" value={form.operador} onChange={handleChange} error={errors.operador} />
            <FormField label="Tracking" name="tracking" value={form.tracking} onChange={handleChange} error={errors.tracking} disabled={Boolean(editing)} />
            <FormField label="Pais destino" name="pais_destino" value={form.pais_destino} onChange={handleChange} error={errors.pais_destino} />
            <FormField label="Costo" name="costo" type="number" value={form.costo} onChange={handleChange} error={errors.costo} />
            <FormField label="Estado" name="estado" type="select" value={form.estado} onChange={handleChange} options={statusOptions} error={errors.estado} />
            <button className="btn primary full" type="submit">
              Guardar
            </button>
          </form>
        </Modal>
      )}
      {deleting && (
        <Modal title="Confirmar eliminacion" onClose={() => setDeleting(null)}>
          <ConfirmBox message={`Eliminar envio ${deleting.tracking}?`} onConfirm={confirmDelete} onCancel={() => setDeleting(null)} />
        </Modal>
      )}
    </section>
  );
}

export default ShippingPage;
