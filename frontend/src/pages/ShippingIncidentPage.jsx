import { useEffect, useState } from "react";
import { CheckCircle } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import DataTable from "../components/DataTable.jsx";
import { shippingIncidentService } from "../services/shippingService";
import { getCurrentRole } from "../services/authService";
import { getErrorMessage } from "../services/errorService";
import { useToast } from "../context/ToastContext.jsx";
import { formatDate, normalizeList } from "../utils/formatters";

function ShippingIncidentPage() {
  const { notify } = useToast();
  const rol = getCurrentRole();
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
    { key: "tracking", label: "Tracking" },
    { key: "tipo", label: "Tipo" },
    { key: "descripcion", label: "Descripcion" },
    { key: "resuelta", label: "Resuelta", render: (row) => row.resuelta ? "Si" : "No" },
    { key: "fecha_creacion", label: "Fecha", render: (row) => formatDate(row.fecha_creacion) }
  ];

  return (
    <section>
      <PageHeader title="Incidencias logisticas" subtitle="Registro y resolucion de problemas en envios" />
      <DataTable columns={columns} rows={rows} actions={(row) => (rol === "ADMIN" || rol === "LOGISTICA") && !row.resuelta ? <button className="icon-button success" onClick={() => resolve(row)}><CheckCircle size={16} /></button> : null} />
    </section>
  );
}

export default ShippingIncidentPage;
