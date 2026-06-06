import { useEffect, useState } from "react";
import PageHeader from "../components/PageHeader.jsx";
import DataTable from "../components/DataTable.jsx";
import { auditService } from "../services/dashboardService";
import { getErrorMessage } from "../services/errorService";
import { useToast } from "../context/ToastContext.jsx";
import { formatDate, normalizeList } from "../utils/formatters";

function AuditPage() {
  const { notify } = useToast();
  const [rows, setRows] = useState([]);

  async function load() {
    try {
      setRows(normalizeList(await auditService.list()));
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  useEffect(() => { load(); }, []);

  const columns = [
    { key: "id", label: "ID" },
    { key: "usuario_correo", label: "Usuario" },
    { key: "tabla", label: "Tabla" },
    { key: "accion", label: "Accion" },
    { key: "descripcion", label: "Descripcion" },
    { key: "fecha", label: "Fecha", render: (row) => formatDate(row.fecha) }
  ];

  return (
    <section>
      <PageHeader title="Auditoria" subtitle="Registro de acciones criticas" />
      <DataTable columns={columns} rows={rows} />
    </section>
  );
}

export default AuditPage;
