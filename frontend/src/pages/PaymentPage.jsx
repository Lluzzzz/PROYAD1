import { useEffect, useState } from "react";
import { Check, Clock, Plus, X } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import DataTable from "../components/DataTable.jsx";
import Modal from "../components/Modal.jsx";
import FormField from "../components/FormField.jsx";
import { orderService } from "../services/orderService";
import { paymentService } from "../services/paymentService";
import { getErrorMessage } from "../services/errorService";
import { useToast } from "../context/ToastContext.jsx";
import { getCurrentRole } from "../services/authService";
import { formatDate, formatMoney, normalizeList } from "../utils/formatters";

function PaymentPage() {
  const { notify } = useToast();
  const rol = getCurrentRole();
  const [rows, setRows] = useState([]);
  const [orders, setOrders] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ pedido: "", metodo: "Tarjeta internacional", monto: "", moneda: "BOB", estado: "PENDIENTE" });

  async function load() {
    try {
      const [paymentData, orderData] = await Promise.all([paymentService.list(), orderService.list()]);
      setRows(normalizeList(paymentData));
      setOrders(normalizeList(orderData));
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  useEffect(() => { load(); }, []);

  function change(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    try {
      await paymentService.create({ ...form, pedido: Number(form.pedido), monto: String(form.monto) });
      notify("success", "Pago creado");
      setOpen(false);
      load();
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  async function run(row, actionName, message) {
    try {
      await paymentService.action(row.id, actionName);
      notify("success", message);
      load();
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  const orderOptions = orders.map((item) => ({ value: item.id, label: `Pedido ${item.id} - ${formatMoney(item.total)} ${item.moneda_codigo}` }));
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
      <PageHeader title="Pagos" subtitle="Pasarela simulada" action={<button type="button" className="btn primary" onClick={() => setOpen(true)}><Plus size={18} />Nuevo</button>} />
      <DataTable columns={columns} rows={rows} actions={(row) => rol === "ADMIN" ? (
        <>
          <button type="button" className="icon-button success" onClick={() => run(row, "approve", "Pago aprobado")}><Check size={16} /></button>
          <button type="button" className="icon-button warning" onClick={() => run(row, "review", "Pago en revision")}><Clock size={16} /></button>
          <button type="button" className="icon-button delete" onClick={() => run(row, "reject", "Pago rechazado")}><X size={16} /></button>
        </>
      ) : null} />
      {open && (
        <Modal title="Nuevo pago" onClose={() => setOpen(false)}>
          <form className="form-grid two" onSubmit={submit}>
            <FormField label="Pedido" name="pedido" type="select" value={form.pedido} onChange={change} options={orderOptions} />
            <FormField label="Metodo" name="metodo" value={form.metodo} onChange={change} />
            <FormField label="Monto" name="monto" type="number" value={form.monto} onChange={change} />
            <FormField label="Moneda" name="moneda" value={form.moneda} onChange={change} />
            <button type="submit" className="btn primary full">Guardar</button>
          </form>
        </Modal>
      )}
    </section>
  );
}

export default PaymentPage;
