import { useEffect, useState } from "react";
import { AlertTriangle, Plus } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import DataTable from "../components/DataTable.jsx";
import Modal from "../components/Modal.jsx";
import FormField from "../components/FormField.jsx";
import { incidentTypes, shippingStatus } from "../config/appConfig";
import { orderService } from "../services/orderService";
import { shippingService } from "../services/shippingService";
import { getErrorMessage } from "../services/errorService";
import { useToast } from "../context/ToastContext.jsx";
import { getCurrentRole } from "../services/authService";
import { formatDate, formatMoney, normalizeList } from "../utils/formatters";

function ShippingPage() {
  const { notify } = useToast();
  const rol = getCurrentRole();
  const canManage = rol === "ADMIN" || rol === "LOGISTICA";
  const [rows, setRows] = useState([]);
  const [orders, setOrders] = useState([]);
  const [open, setOpen] = useState(false);
  const [incidentOpen, setIncidentOpen] = useState(null);
  const [form, setForm] = useState({ pedido: "", operador: "", pais_destino: "", costo: "0", estado: "SIN_GUIA" });
  const [incidentForm, setIncidentForm] = useState({ tipo: "DEMORA_OPERADOR", descripcion: "" });

  async function load() {
    try {
      const [shippingData, orderData] = await Promise.all([shippingService.list(), orderService.list()]);
      setRows(normalizeList(shippingData));
      setOrders(normalizeList(orderData));
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  useEffect(() => { load(); }, []);

  function change(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function changeIncident(event) {
    const { name, value } = event.target;
    setIncidentForm((current) => ({ ...current, [name]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    try {
      await shippingService.create({ ...form, pedido: Number(form.pedido), costo: String(form.costo) });
      notify("success", "Envio creado");
      setOpen(false);
      load();
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  async function submitIncident(event) {
    event.preventDefault();
    try {
      await shippingService.action(incidentOpen.id, "add-incident", incidentForm);
      notify("success", "Incidencia registrada");
      setIncidentOpen(null);
      setIncidentForm({ tipo: "DEMORA_OPERADOR", descripcion: "" });
      load();
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  async function changeStatus(row, estado) {
    try {
      await shippingService.action(row.id, "change-status", { estado });
      notify("success", "Estado actualizado");
      load();
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  const orderOptions = orders.map((item) => ({ value: item.id, label: `Pedido ${item.id} - ${item.estado}` }));
  const columns = [
    { key: "id", label: "ID" },
    { key: "pedido", label: "Pedido" },
    { key: "operador", label: "Operador" },
    { key: "tracking", label: "Tracking" },
    { key: "pais_destino", label: "Pais" },
    { key: "costo", label: "Costo", render: (row) => formatMoney(row.costo) },
    { key: "ubicacion_actual", label: "Ubicacion" },
    { key: "estado", label: "Estado" },
    { key: "fecha_creacion", label: "Fecha", render: (row) => formatDate(row.fecha_creacion) }
  ];

  return (
    <section>
      <PageHeader title="Envios" subtitle="Tracking y seguimiento logistico" action={canManage ? <button type="button" className="btn primary" onClick={() => setOpen(true)}><Plus size={18} />Nuevo</button> : null} />
      <DataTable columns={columns} rows={rows} actions={(row) => canManage ? (
        <>
          <select className="table-select" value={row.estado} onChange={(event) => changeStatus(row, event.target.value)}>
            {shippingStatus.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
          <button type="button" className="icon-button warning" title="Registrar incidencia" onClick={() => setIncidentOpen(row)}><AlertTriangle size={16} /></button>
        </>
      ) : null} />
      {open && (
        <Modal title="Nuevo envio" onClose={() => setOpen(false)}>
          <form className="form-grid two" onSubmit={submit}>
            <FormField label="Pedido" name="pedido" type="select" value={form.pedido} onChange={change} options={orderOptions} />
            <FormField label="Operador" name="operador" value={form.operador} onChange={change} />
            <FormField label="Pais destino" name="pais_destino" value={form.pais_destino} onChange={change} />
            <FormField label="Costo" name="costo" type="number" value={form.costo} onChange={change} />
            <FormField label="Estado" name="estado" type="select" value={form.estado} onChange={change} options={shippingStatus} />
            <button type="submit" className="btn primary full">Guardar</button>
          </form>
        </Modal>
      )}
      {incidentOpen && (
        <Modal title={`Incidencia ${incidentOpen.tracking || incidentOpen.id}`} onClose={() => setIncidentOpen(null)}>
          <form className="form-grid" onSubmit={submitIncident}>
            <FormField label="Tipo" name="tipo" type="select" value={incidentForm.tipo} onChange={changeIncident} options={incidentTypes} />
            <FormField label="Descripcion" name="descripcion" type="textarea" value={incidentForm.descripcion} onChange={changeIncident} />
            <button type="submit" className="btn primary full">Registrar</button>
          </form>
        </Modal>
      )}
    </section>
  );
}

export default ShippingPage;
