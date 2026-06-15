import { useEffect, useState } from "react";
import { Check, DollarSign, X } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import DataTable from "../components/DataTable.jsx";
import { refundService } from "../services/returnService";
import { getCurrentRole } from "../services/authService";
import { getErrorMessage } from "../services/errorService";
import { useToast } from "../context/ToastContext.jsx";
import { formatDate, formatMoney, normalizeList } from "../utils/formatters";

function RefundsPage() {
  const { notify } = useToast();
  const rol = getCurrentRole();
  const canAdmin = rol === "ADMIN";

  const [rows, setRows] = useState([]);

  async function load() {
    try {
      const data = await refundService.list();
      setRows(normalizeList(data));
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function run(row, action, message) {
    try {
      await refundService.action(row.id, action);
      notify("success", message);
      load();
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  function renderActions(row) {
    if (!canAdmin) return null;

    const estado = row.estado;

    return (
      <>
        {estado === "PENDIENTE" && (
          <>
            <button
              className="icon-button success"
              title="Aprobar"
              onClick={() => run(row, "approve", "Reembolso aprobado")}
            >
              <Check size={16} />
            </button>

            <button
              className="icon-button delete"
              title="Rechazar"
              onClick={() => run(row, "reject", "Reembolso rechazado")}
            >
              <X size={16} />
            </button>
          </>
        )}

        {estado === "APROBADO" && (
          <button
            className="icon-button action"
            title="Procesar"
            onClick={() => run(row, "process", "Reembolso procesado")}
          >
            <DollarSign size={16} />
          </button>
        )}
      </>
    );
  }

  const columns = [
    { key: "id", label: "ID" },
    { key: "pedido", label: "Pedido" },
    { key: "cliente_correo", label: "Cliente" },
    { key: "producto_nombre", label: "Producto" },
    {
      key: "monto",
      label: "Monto",
      render: (row) => formatMoney(row.monto)
    },
    { key: "metodo", label: "Metodo" },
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
        title="Reembolsos"
        subtitle="Aprobacion y procesamiento de reembolsos"
      />

      <DataTable
        columns={columns}
        rows={rows}
        actions={(row) => renderActions(row)}
      />
    </section>
  );
}

export default RefundsPage;