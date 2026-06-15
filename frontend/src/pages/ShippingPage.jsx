import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle, PackageCheck, Send, Truck, X } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import DataTable from "../components/DataTable.jsx";
import Modal from "../components/Modal.jsx";
import FormField from "../components/FormField.jsx";
import { shippingService } from "../services/shippingService";
import { getCurrentRole } from "../services/authService";
import { getErrorMessage } from "../services/errorService";
import { useToast } from "../context/ToastContext.jsx";
import { formatDate, normalizeList } from "../utils/formatters";

function ShippingsPage() {
  const { notify } = useToast();
  const rol = getCurrentRole();

  const canManage = ["ADMIN", "LOGISTICA"].includes(rol);

  const [rows, setRows] = useState([]);
  const [incidentOpen, setIncidentOpen] = useState(false);
  const [selectedShipping, setSelectedShipping] = useState(null);
  const [incidentForm, setIncidentForm] = useState({
    tipo: "RETRASO",
    descripcion: ""
  });

  async function load() {
    try {
      const data = await shippingService.list();
      setRows(normalizeList(data));
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function changeStatus(row, estado, message) {
    try {
      await shippingService.changeStatus(row.id, estado);
      notify("success", message);
      load();
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  function openIncident(row) {
    setSelectedShipping(row);
    setIncidentForm({
      tipo: "RETRASO",
      descripcion: ""
    });
    setIncidentOpen(true);
  }

  function changeIncident(event) {
    const { name, value } = event.target;
    setIncidentForm((current) => ({
      ...current,
      [name]: value
    }));
  }

  async function submitIncident(event) {
    event.preventDefault();

    if (!incidentForm.descripcion.trim()) {
      notify("error", "Debe ingresar una descripción para la incidencia");
      return;
    }

    try {
      await shippingService.addIncident(selectedShipping.id, {
        tipo: incidentForm.tipo,
        descripcion: incidentForm.descripcion
      });

      notify("success", "Incidencia registrada correctamente");
      setIncidentOpen(false);
      setSelectedShipping(null);
      load();
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  function renderActions(row) {
    if (!canManage) return null;

    const estado = row.estado;

    return (
      <>
        {estado === "PENDIENTE" && (
          <>
            <button
              type="button"
              className="icon-button action"
              title="Preparar envío"
              onClick={() => changeStatus(row, "EN_PREPARACION", "Envío enviado a preparación")}
            >
              <PackageCheck size={16} />
            </button>

            <button
              type="button"
              className="icon-button delete"
              title="Cancelar envío"
              onClick={() => changeStatus(row, "CANCELADO", "Envío cancelado")}
            >
              <X size={16} />
            </button>
          </>
        )}

        {estado === "EN_PREPARACION" && (
          <>
            <button
              type="button"
              className="icon-button action"
              title="Despachar envío"
              onClick={() => changeStatus(row, "DESPACHADO", "Envío despachado")}
            >
              <Send size={16} />
            </button>

            <button
              type="button"
              className="icon-button warning"
              title="Registrar incidencia"
              onClick={() => openIncident(row)}
            >
              <AlertTriangle size={16} />
            </button>
          </>
        )}

        {estado === "DESPACHADO" && (
          <>
            <button
              type="button"
              className="icon-button action"
              title="Marcar en tránsito"
              onClick={() => changeStatus(row, "EN_TRANSITO", "Envío marcado en tránsito")}
            >
              <Truck size={16} />
            </button>

            <button
              type="button"
              className="icon-button warning"
              title="Registrar incidencia"
              onClick={() => openIncident(row)}
            >
              <AlertTriangle size={16} />
            </button>
          </>
        )}

        {estado === "EN_TRANSITO" && (
          <>
            <button
              type="button"
              className="icon-button success"
              title="Marcar como entregado"
              onClick={() => changeStatus(row, "ENTREGADO", "Envío entregado")}
            >
              <CheckCircle size={16} />
            </button>

            <button
              type="button"
              className="icon-button warning"
              title="Registrar incidencia"
              onClick={() => openIncident(row)}
            >
              <AlertTriangle size={16} />
            </button>
          </>
        )}
      </>
    );
  }

  const columns = [
    { key: "id", label: "ID" },
    { key: "pedido", label: "Pedido" },
    { key: "tracking", label: "Tracking" },
    { key: "transportista", label: "Transportista" },
    { key: "estado", label: "Estado" },
    {
      key: "fecha_envio",
      label: "Fecha de envío",
      render: (row) => formatDate(row.fecha_envio)
    },
    {
      key: "fecha_entrega_estimada",
      label: "Entrega estimada",
      render: (row) => formatDate(row.fecha_entrega_estimada)
    }
  ];

  return (
    <section>
      <PageHeader
        title="Envíos"
        subtitle="Gestión logística de despachos, tránsito, entregas e incidencias"
      />

      <DataTable
        columns={columns}
        rows={rows}
        actions={(row) => renderActions(row)}
      />

      {incidentOpen && (
        <Modal
          title="Registrar incidencia logística"
          onClose={() => setIncidentOpen(false)}
        >
          <form className="form-grid" onSubmit={submitIncident}>
            <FormField
              label="Tipo de incidencia"
              name="tipo"
              type="select"
              value={incidentForm.tipo}
              onChange={changeIncident}
              options={[
                { value: "RETRASO", label: "Retraso" },
                { value: "DAÑO", label: "Daño en producto" },
                { value: "EXTRAVIO", label: "Extravío" },
                { value: "DIRECCION_INCORRECTA", label: "Dirección incorrecta" },
                { value: "OTRO", label: "Otro" }
              ]}
            />

            <FormField
              label="Descripción"
              name="descripcion"
              type="textarea"
              value={incidentForm.descripcion}
              onChange={changeIncident}
            />

            <button className="btn primary full" type="submit">
              Registrar incidencia
            </button>
          </form>
        </Modal>
      )}
    </section>
  );
}

export default ShippingsPage;