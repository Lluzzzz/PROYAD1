import { useEffect, useState } from "react";
import { Ban, CheckCircle, PackageCheck, Send } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import DataTable from "../components/DataTable.jsx";
import { orderService } from "../services/orderService";
import { getErrorMessage } from "../services/errorService";
import { useToast } from "../context/ToastContext.jsx";
import { formatDate, formatMoney, normalizeList } from "../utils/formatters";
import { getCurrentRole } from "../services/authService";

function OrderPage() {
  const { notify } = useToast();
  const rol = getCurrentRole();
  const [rows, setRows] = useState([]);

  async function load() {
    try {
      const data = await orderService.list();
      setRows(normalizeList(data));
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function run(row, actionName, message) {
    try {
      await orderService.action(row.id, actionName);
      notify("success", message);
      load();
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  function renderActions(row) {
    if (!["ADMIN", "ALMACEN", "LOGISTICA"].includes(rol)) return null;

    const estado = row.estado;

    return (
      <>
        {["PENDIENTE", "PAGADO"].includes(estado) && (
          <button
            type="button"
            className="icon-button action"
            title="Preparar pedido"
            onClick={() => run(row, "prepare", "Pedido enviado a preparación")}
          >
            <PackageCheck size={16} />
          </button>
        )}

        {estado === "EN_PREPARACION" && (
          <button
            type="button"
            className="icon-button action"
            title="Despachar pedido"
            onClick={() => run(row, "dispatch", "Pedido despachado")}
          >
            <Send size={16} />
          </button>
        )}

        {estado === "DESPACHADO" && (
          <button
            type="button"
            className="icon-button success"
            title="Marcar como entregado"
            onClick={() => run(row, "deliver", "Pedido entregado")}
          >
            <CheckCircle size={16} />
          </button>
        )}

        {["PENDIENTE", "PAGADO", "EN_PREPARACION"].includes(estado) && (
          <button
            type="button"
            className="icon-button delete"
            title="Cancelar pedido"
            onClick={() => run(row, "cancel", "Pedido cancelado")}
          >
            <Ban size={16} />
          </button>
        )}
      </>
    );
  }

  const columns = [
    { key: "id", label: "ID" },
    { key: "usuario_correo", label: "Cliente" },
    { key: "pais_destino", label: "Pais" },
    { key: "moneda_codigo", label: "Moneda" },
    {
      key: "total",
      label: "Total",
      render: (row) => formatMoney(row.total)
    },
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
        title="Pedidos"
        subtitle="Seguimiento desde checkout hasta entrega"
      />

      <DataTable
        columns={columns}
        rows={rows}
        actions={(row) => renderActions(row)}
      />
    </section>
  );
}

export default OrderPage;