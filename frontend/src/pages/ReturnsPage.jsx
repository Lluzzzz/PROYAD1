import { useEffect, useState } from "react";
import { Check, Eye, PackageCheck, Plus, RefreshCw, RotateCcw, X } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import DataTable from "../components/DataTable.jsx";
import Modal from "../components/Modal.jsx";
import FormField from "../components/FormField.jsx";
import { orderService } from "../services/orderService";
import { returnService } from "../services/returnService";
import { getCurrentRole } from "../services/authService";
import { getErrorMessage } from "../services/errorService";
import { useToast } from "../context/ToastContext.jsx";
import { formatDate, formatMoney, normalizeList } from "../utils/formatters";

function ReturnsPage() {
  const { notify } = useToast();
  const rol = getCurrentRole();
  const canAdmin = rol === "ADMIN";
  const canCreate = rol === "CLIENTE" || rol === "ADMIN";

  const [rows, setRows] = useState([]);
  const [orders, setOrders] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    pedido: "",
    detalle: "",
    cantidad: "1",
    motivo: ""
  });

  async function load() {
    try {
      const [returnData, orderData] = await Promise.all([
        returnService.list(),
        orderService.list()
      ]);

      setRows(normalizeList(returnData));
      setOrders(normalizeList(orderData));
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  useEffect(() => {
    load();
  }, []);

  function change(event) {
    const { name, value } = event.target;

    setForm((current) => {
      const next = { ...current, [name]: value };

      if (name === "pedido") {
        next.detalle = "";
      }

      return next;
    });
  }

  async function submit(event) {
    event.preventDefault();

    if (!form.pedido || !form.detalle || !form.cantidad || !form.motivo) {
      notify("error", "Complete todos los campos");
      return;
    }

    try {
      await returnService.create({
        pedido: Number(form.pedido),
        detalle: Number(form.detalle),
        cantidad: Number(form.cantidad),
        motivo: form.motivo
      });

      notify("success", "Solicitud registrada");
      setOpen(false);
      setForm({
        pedido: "",
        detalle: "",
        cantidad: "1",
        motivo: ""
      });
      load();
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  async function run(row, action, message) {
    try {
      await returnService.action(row.id, action);
      notify("success", message);
      load();
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  function getOrderLabel(item) {
    return `Pedido ${item.id} - ${item.estado}`;
  }

  const validOrders = orders.filter((item) =>
    ["ENTREGADO", "DESPACHADO"].includes(item.estado)
  );

  const orderOptions = validOrders.map((item) => ({
    value: item.id,
    label: getOrderLabel(item)
  }));

  const selectedOrder = orders.find((item) => String(item.id) === String(form.pedido));

  const details = normalizeList(
    selectedOrder?.detalles ||
    selectedOrder?.items ||
    selectedOrder?.detalle ||
    []
  );

  const detailOptions = details.map((item) => ({
    value: item.id,
    label: `${item.producto_nombre || item.producto?.nombre || item.producto || "Producto"} - Cantidad ${item.cantidad}`
  }));

  function renderActions(row) {
    if (!canAdmin) return null;

    const estado = row.estado;

    return (
      <>
        {estado === "SOLICITADA" && (
          <button
            className="icon-button action"
            title="Revisar"
            onClick={() => run(row, "review", "Solicitud en revision")}
          >
            <Eye size={16} />
          </button>
        )}

        {estado === "EN_REVISION" && (
          <>
            <button
              className="icon-button success"
              title="Aprobar"
              onClick={() => run(row, "approve", "Solicitud aprobada")}
            >
              <Check size={16} />
            </button>

            <button
              className="icon-button delete"
              title="Rechazar"
              onClick={() => run(row, "reject", "Solicitud rechazada")}
            >
              <X size={16} />
            </button>
          </>
        )}

        {estado === "APROBADA" && (
          <button
            className="icon-button warning"
            title="Producto recibido"
            onClick={() => run(row, "receive-product", "Producto recibido")}
          >
            <PackageCheck size={16} />
          </button>
        )}

        {estado === "PRODUCTO_RECIBIDO" && (
          <button
            className="icon-button action"
            title="Crear reembolso"
            onClick={() => run(row, "create-refund", "Reembolso creado")}
          >
            <RotateCcw size={16} />
          </button>
        )}

        {estado === "REEMBOLSADA" && (
          <button
            className="icon-button success"
            title="Cerrar solicitud"
            onClick={() => run(row, "close", "Solicitud cerrada")}
          >
            <RefreshCw size={16} />
          </button>
        )}
      </>
    );
  }

  const columns = [
    { key: "id", label: "ID" },
    { key: "cliente_correo", label: "Cliente" },
    { key: "pedido", label: "Pedido" },
    { key: "producto_nombre", label: "Producto" },
    { key: "cantidad", label: "Cantidad" },
    { key: "estado", label: "Estado" },
    {
      key: "monto_estimado",
      label: "Monto",
      render: (row) => formatMoney(row.monto_estimado)
    },
    {
      key: "fecha_solicitud",
      label: "Fecha",
      render: (row) => formatDate(row.fecha_solicitud)
    }
  ];

  return (
    <section>
      <PageHeader
        title="Devoluciones"
        subtitle="Solicitudes, revision y cierre"
        action={
          canCreate ? (
            <button className="btn primary" onClick={() => setOpen(true)}>
              <Plus size={18} />
              Nueva
            </button>
          ) : null
        }
      />

      <DataTable
        columns={columns}
        rows={rows}
        actions={(row) => renderActions(row)}
      />

      {open && (
        <Modal title="Nueva devolucion" onClose={() => setOpen(false)}>
          <form className="form-grid two" onSubmit={submit}>
            <FormField
              label="Pedido"
              name="pedido"
              type="select"
              value={form.pedido}
              onChange={change}
              options={orderOptions}
            />

            <FormField
              label="Detalle"
              name="detalle"
              type="select"
              value={form.detalle}
              onChange={change}
              options={detailOptions}
            />

            <FormField
              label="Cantidad"
              name="cantidad"
              type="number"
              value={form.cantidad}
              onChange={change}
            />

            <FormField
              label="Motivo"
              name="motivo"
              type="textarea"
              value={form.motivo}
              onChange={change}
            />

            <button className="btn primary full" type="submit">
              Enviar solicitud
            </button>
          </form>
        </Modal>
      )}
    </section>
  );
}

export default ReturnsPage;