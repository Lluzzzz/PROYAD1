import { useEffect, useState } from "react";
import { PackageCheck, Send } from "lucide-react";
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
      setRows(normalizeList(await orderService.list()));
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  useEffect(() => { load(); }, []);

  async function run(row, actionName, message) {
    try {
      await orderService.action(row.id, actionName);
      notify("success", message);
      load();
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  const columns = [
    { key: "id", label: "ID" },
    { key: "usuario_correo", label: "Cliente" },
    { key: "pais_destino", label: "Pais" },
    { key: "moneda_codigo", label: "Moneda" },
    { key: "total", label: "Total", render: (row) => formatMoney(row.total) },
    { key: "estado", label: "Estado" },
    { key: "fecha_creacion", label: "Fecha", render: (row) => formatDate(row.fecha_creacion) }
  ];

  return (
    <section>
      <PageHeader title="Pedidos" subtitle="Seguimiento desde checkout hasta entrega" />
      <DataTable columns={columns} rows={rows} actions={(row) => (
        <>
          {(rol === "ADMIN" || rol === "ALMACEN") && row.estado === "PAGADO" && <button type="button" className="icon-button action" onClick={() => run(row, "prepare", "Pedido en preparacion")}><PackageCheck size={16} /></button>}
          {(rol === "ADMIN" || rol === "ALMACEN") && row.estado === "EN_PREPARACION" && <button type="button" className="icon-button action" onClick={() => run(row, "complete-preparation", "Pedido listo para despacho")}><Send size={16} /></button>}
        </>
      )} />
    </section>
  );
}

export default OrderPage;
