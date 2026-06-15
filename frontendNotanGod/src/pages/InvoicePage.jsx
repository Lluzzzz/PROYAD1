import { useEffect, useState } from "react";
import { Download, FilePlus } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import DataTable from "../components/DataTable.jsx";
import Modal from "../components/Modal.jsx";
import FormField from "../components/FormField.jsx";
import { downloadInvoice, emitInvoice, invoiceService } from "../services/billingService";
import { orderService } from "../services/orderService";
import { getErrorMessage } from "../services/errorService";
import { useToast } from "../context/ToastContext.jsx";
import { getCurrentRole } from "../services/authService";
import { downloadBlob, formatDate, formatMoney, normalizeList } from "../utils/formatters";

function InvoicePage() {
  const { notify } = useToast();
  const rol = getCurrentRole();
  const [rows, setRows] = useState([]);
  const [orders, setOrders] = useState([]);
  const [open, setOpen] = useState(false);
  const [pedido, setPedido] = useState("");

  async function load() {
    try {
      const [invoiceData, orderData] = await Promise.all([invoiceService.list(), orderService.list()]);
      setRows(normalizeList(invoiceData));
      setOrders(normalizeList(orderData));
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  useEffect(() => { load(); }, []);

  async function submit(event) {
    event.preventDefault();
    try {
      await emitInvoice(Number(pedido));
      notify("success", "Factura emitida");
      setOpen(false);
      load();
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  async function download(row) {
    try {
      const blob = await downloadInvoice(row.id);
      downloadBlob(blob, `${row.numero}.pdf`);
      notify("success", "Factura descargada");
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  const orderOptions = orders.map((item) => ({ value: item.id, label: `Pedido ${item.id} - ${item.estado} - ${formatMoney(item.total)}` }));
  const columns = [
    { key: "id", label: "ID" },
    { key: "pedido", label: "Pedido" },
    { key: "cliente", label: "Cliente" },
    { key: "numero", label: "Numero" },
    { key: "monto_total", label: "Total", render: (row) => formatMoney(row.monto_total) },
    { key: "estado", label: "Estado" },
    { key: "fecha_emision", label: "Fecha", render: (row) => formatDate(row.fecha_emision) }
  ];

  return (
    <section>
      <PageHeader title="Facturas" subtitle="Facturas PDF descargables" action={rol === "ADMIN" ? <button type="button" className="btn primary" onClick={() => setOpen(true)}><FilePlus size={18} />Emitir</button> : null} />
      <DataTable columns={columns} rows={rows} actions={(row) => <button type="button" className="icon-button action" onClick={() => download(row)}><Download size={16} /></button>} />
      {open && (
        <Modal title="Emitir factura" onClose={() => setOpen(false)}>
          <form className="form-grid" onSubmit={submit}>
            <FormField label="Pedido" name="pedido" type="select" value={pedido} onChange={(event) => setPedido(event.target.value)} options={orderOptions} />
            <button type="submit" className="btn primary full">Emitir</button>
          </form>
        </Modal>
      )}
    </section>
  );
}

export default InvoicePage;
