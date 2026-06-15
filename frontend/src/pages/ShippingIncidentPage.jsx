import { useEffect, useState } from "react";
import { CheckCircle } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import DataTable from "../components/DataTable.jsx";
import { shippingIncidentService } from "../services/shippingService";
import { getCurrentRole } from "../services/authService";
import { getErrorMessage } from "../services/errorService";
import { useToast } from "../context/ToastContext.jsx";
import { formatDate, normalizeList } from "../utils/formatters";

function ShippingIncidentsPage() {
  const { notify } = useToast();
  const rol = getCurrentRole();
  const canManage = ["ADMIN", "LOGISTICA"].includes(rol);

  const [rows, setRows] = useState([]);

  async function load() {
    try {
      const data = await shippingIncidentService.list();
      setRows(normalizeList(data));
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function resolve(row) {
    try {
      await shippingIncidentService.resolve(row.id);
      notify("success", "Incidencia marcada como resuelta");
      load();
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  function renderActions(row) {
    if (!canManage) return null;

    const resolved =
      row.resuelta === true ||
      row.estado === "RESUELTA" ||
      row.estado === "RESUELTO";

    if (resolved) return null;

    return (
      <button
        type="button"
        className="icon-button success"
        title="Resolver incidencia"
        onClick={() => resolve(row)}
      >
        <CheckCircle size={16} />
      </button>
    );
  }

  const columns = [
    { key: "id", label: "ID" },
    { key: "envio", label: "Envío" },
    { key: "tracking", label: "Tracking" },
    { key: "tipo", label: "Tipo" },
    { key: "descripcion", label: "Descripción" },
    { key: "estado", label: "Estado" },
    {
      key: "fecha_creacion",
      label: "Fecha",
      render: (row) => formatDate(row.fecha_creacion)
    }
  ];

  return (
    <section>
      <PageHeader
        title="Incidencias logísticas"
        subtitle="Control de problemas registrados durante el proceso de envío"
      />

      <DataTable
        columns={columns}
        rows={rows}
        actions={(row) => renderActions(row)}
      />
    </section>
  );
}

export default ShippingIncidentsPage;