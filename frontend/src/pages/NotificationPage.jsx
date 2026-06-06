import { useEffect, useState } from "react";
import { CheckCheck } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import DataTable from "../components/DataTable.jsx";
import { markAllNotificationsRead, notificationService } from "../services/dashboardService";
import { getErrorMessage } from "../services/errorService";
import { useToast } from "../context/ToastContext.jsx";
import { formatDate, normalizeList } from "../utils/formatters";

function NotificationPage() {
  const { notify } = useToast();
  const [rows, setRows] = useState([]);

  async function load() {
    try {
      setRows(normalizeList(await notificationService.list()));
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  useEffect(() => { load(); }, []);

  async function markRead(row) {
    try {
      await notificationService.action(row.id, "mark-read");
      notify("success", "Notificacion leida");
      load();
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  async function markAll() {
    try {
      await markAllNotificationsRead();
      notify("success", "Notificaciones leidas");
      load();
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  const columns = [
    { key: "id", label: "ID" },
    { key: "tipo", label: "Tipo" },
    { key: "titulo", label: "Titulo" },
    { key: "mensaje", label: "Mensaje" },
    { key: "leido", label: "Leido", render: (row) => row.leido ? "Si" : "No" },
    { key: "fecha_creacion", label: "Fecha", render: (row) => formatDate(row.fecha_creacion) }
  ];

  return (
    <section>
      <PageHeader title="Notificaciones" subtitle="Alertas internas del sistema" action={<button type="button" className="btn primary" onClick={markAll}><CheckCheck size={18} />Marcar todo</button>} />
      <DataTable columns={columns} rows={rows} actions={(row) => !row.leido ? <button type="button" className="icon-button success" onClick={() => markRead(row)}><CheckCheck size={16} /></button> : null} />
    </section>
  );
}

export default NotificationPage;
