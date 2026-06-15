import { useEffect, useState } from "react";
import { Check, RefreshCw, X } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import DataTable from "../components/DataTable.jsx";
import { refundService } from "../services/returnService";
import { getErrorMessage } from "../services/errorService";
import { useToast } from "../context/ToastContext.jsx";
import { formatDate, formatMoney, normalizeList } from "../utils/formatters";
import { getCurrentRole } from "../services/authService";

function RefundPage() {
  const { notify } = useToast();
  const rol = getCurrentRole();
  const isAdmin = rol === "ADMIN";
  const [rows, setRows] = useState([]);

  async function load() {
    try {
      setRows(normalizeList(await refundService.list()));
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  useEffect(() => { load(); }, []);

  async function action(row, actionName, message) {
    try {
      await refundService.action(row.id, actionName);
      notify("success", message);
      load();
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  const columns = [
    { key: "id", label: "ID" },
    { key: "pedido", label: "Pedido" },
    { key: "producto_nombre", label: "Producto" },
    { key: "monto", label: "Monto", render: (row) => formatMoney(row.monto) },
    { key: "metodo", label: "Metodo" },
    { key: "estado", label: "Estado" },
    { key: "fecha_creacion", label: "Fecha", render: (row) => formatDate(row.fecha_creacion) }
  ];

  return (
    <section>
      <PageHeader title="Reembolsos" subtitle="Reembolsos derivados de devoluciones aprobadas" />
      <DataTable columns={columns} rows={rows} actions={(row) => isAdmin ? (
        <>
          <button type="button" className="icon-button success" title="Aprobar" onClick={() => action(row, "approve", "Reembolso aprobado")}><Check size={16} /></button>
          <button type="button" className="icon-button delete" title="Rechazar" onClick={() => action(row, "reject", "Reembolso rechazado")}><X size={16} /></button>
          <button type="button" className="icon-button action" title="Procesar" onClick={() => action(row, "process", "Reembolso procesado")}><RefreshCw size={16} /></button>
        </>
      ) : null} />
    </section>
  );
}

export default RefundPage;
