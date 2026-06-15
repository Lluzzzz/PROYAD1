import { useEffect, useMemo, useState } from "react";
import { Check, PackageCheck, Plus, RefreshCw, X } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import DataTable from "../components/DataTable.jsx";
import Modal from "../components/Modal.jsx";
import FormField from "../components/FormField.jsx";
import { returnService } from "../services/returnService";
import { orderService } from "../services/orderService";
import { getErrorMessage } from "../services/errorService";
import { useToast } from "../context/ToastContext.jsx";
import { getCurrentRole } from "../services/authService";
import { formatDate, formatMoney, normalizeList } from "../utils/formatters";

function ReturnPage() {
  const { notify } = useToast();
  const rol = getCurrentRole();
  const isAdmin = rol === "ADMIN";
  const isClient = rol === "CLIENTE";
  const [rows, setRows] = useState([]);
  const [orders, setOrders] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ pedido: "", detalle: "", cantidad: "1", motivo: "" });

  async function load() {
    try {
      const [returnData, orderData] = await Promise.all([returnService.list(), orderService.list()]);
      setRows(normalizeList(returnData));
      setOrders(normalizeList(orderData));
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  useEffect(() => { load(); }, []);

  function change(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value, ...(name === "pedido" ? { detalle: "" } : {}) }));
  }

  const detailOptions = useMemo(() => {
    const selected = orders.find((item) => String(item.id) === String(form.pedido));
    return normalizeList(selected?.detalles || selected?.items || selected?.details).map((item) => ({
      value: item.id,
      label: `${item.producto_nombre || item.producto?.nombre || "Producto"} - Cantidad ${item.cantidad}`
    }));
  }, [orders, form.pedido]);

  async function submit(event) {
    event.preventDefault();
    try {
      await returnService.create({
        pedido: Number(form.pedido),
        detalle: Number(form.detalle),
        cantidad: Number(form.cantidad),
        motivo: form.motivo
      });
      notify("success", "Solicitud registrada");
      setOpen(false);
      setForm({ pedido: "", detalle: "", cantidad: "1", motivo: "" });
      load();
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  async function action(row, actionName, message) {
    try {
      await returnService.action(row.id, actionName);
      notify("success", message);
      load();
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  const orderOptions = orders.map((item) => ({ value: item.id, label: `Pedido ${item.id} - ${item.estado} - ${formatMoney(item.total)}` }));
  const columns = [
    { key: "id", label: "ID" },
    { key: "pedido", label: "Pedido" },
    { key: "producto_nombre", label: "Producto" },
    { key: "cantidad", label: "Cantidad" },
    { key: "motivo", label: "Motivo" },
    { key: "monto_estimado", label: "Monto", render: (row) => formatMoney(row.monto_estimado) },
    { key: "estado", label: "Estado" },
    { key: "fecha_solicitud", label: "Fecha", render: (row) => formatDate(row.fecha_solicitud) }
  ];

  return (
    <section>
      <PageHeader title="Devoluciones" subtitle="Solicitudes de devolucion y revision administrativa" action={isClient ? <button type="button" className="btn primary" onClick={() => setOpen(true)}><Plus size={18} />Nueva</button> : null} />
      <DataTable columns={columns} rows={rows} actions={(row) => isAdmin ? (
        <>
          <button type="button" className="icon-button action" title="Revisar" onClick={() => action(row, "review", "Solicitud en revision")}><RefreshCw size={16} /></button>
          <button type="button" className="icon-button success" title="Aprobar" onClick={() => action(row, "approve", "Devolucion aprobada")}><Check size={16} /></button>
          <button type="button" className="icon-button delete" title="Rechazar" onClick={() => action(row, "reject", "Devolucion rechazada")}><X size={16} /></button>
          <button type="button" className="icon-button warning" title="Producto recibido" onClick={() => action(row, "receive-product", "Producto recibido")}><PackageCheck size={16} /></button>
          <button type="button" className="icon-button action" title="Crear reembolso" onClick={() => action(row, "create-refund", "Reembolso creado")}><RefreshCw size={16} /></button>
        </>
      ) : null} />
      {open && (
        <Modal title="Nueva devolucion" onClose={() => setOpen(false)}>
          <form className="form-grid two" onSubmit={submit}>
            <FormField label="Pedido" name="pedido" type="select" value={form.pedido} onChange={change} options={orderOptions} />
            <FormField label="Detalle" name="detalle" type="select" value={form.detalle} onChange={change} options={detailOptions} />
            <FormField label="Cantidad" name="cantidad" type="number" value={form.cantidad} onChange={change} />
            <FormField label="Motivo" name="motivo" type="textarea" value={form.motivo} onChange={change} />
            <button type="submit" className="btn primary full">Guardar</button>
          </form>
        </Modal>
      )}
    </section>
  );
}

export default ReturnPage;
