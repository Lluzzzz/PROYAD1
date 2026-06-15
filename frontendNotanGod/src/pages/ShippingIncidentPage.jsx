import { useEffect, useState } from "react";
import { CheckCircle } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import DataTable from "../components/DataTable.jsx";
import { shippingIncidentService } from "../services/shippingService";
import { getErrorMessage } from "../services/errorService";
import { useToast } from "../context/ToastContext.jsx";
import { formatDate, normalizeList } from "../utils/formatters";
import { getCurrentRole } from "../services/authService";

function ShippingIncidentPage() {
  const { notify } = useToast();
  const rol = getCurrentRole();
  const canResolve = rol === "ADMIN" || rol === "LOGISTICA";
  const [rows, setRows] = useState([]);

  async function load() {
    try {
      setRows(normalizeList(await shippingIncidentService.list()));
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  useEffect(() => { load(); }, []);

  async function resolve(row) {
    try {
      await shippingIncidentService.action(row.id, "resolve");
      notify("success", "Incidencia resuelta");
      load();
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  const columns = [
    { key: "id", label: "ID" },
    { key: "tracking", label: "Tracking", render: (row) => row.tracking || row.envio_tracking || row.envio?.tracking || `Envio ${row.envio}` },
    { key: "tipo", label: "Tipo" },
    { key: "descripcion", label: "Descripcion" },
    { key: "resuelta", label: "Resuelta", render: (row) => row.resuelta ? "Si" : "No" },
    { key: "fecha_creacion", label: "Fecha", render: (row) => formatDate(row.fecha_creacion) }
  ];

  return (
    <section>
      <PageHeader title="Incidencias logisticas" subtitle="Incidencias registradas durante el envio" />
      <DataTable columns={columns} rows={rows} actions={(row) => canResolve && !row.resuelta ? (
        <button type="button" className="icon-button success" onClick={() => resolve(row)}><CheckCircle size={16} /></button>
      ) : null} />
    </section>
  );
}

export default ShippingIncidentPage;
