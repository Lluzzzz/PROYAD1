import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import DataTable from "../components/DataTable.jsx";
import Modal from "../components/Modal.jsx";
import FormField from "../components/FormField.jsx";
import ConfirmBox from "../components/ConfirmBox.jsx";
import { currencyService } from "../services/catalogService";
import { getErrorMessage } from "../services/errorService";
import { useNotification } from "../context/NotificationContext";
import { isPositiveNumber, validateRequiredFields } from "../utils/validators";
import { normalizeList } from "../utils/formatters";

function CurrencyPage() {
  const { notify } = useNotification();
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState({ codigo: "", nombre: "", tipo_cambio: "", estado: true });
  const [errors, setErrors] = useState({});
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  async function loadData() {
    try {
      const data = await currencyService.list();
      setRows(normalizeList(data));
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function openCreate() {
    setEditing(null);
    setForm({ codigo: "", nombre: "", tipo_cambio: "", estado: true });
    setErrors({});
    setModalOpen(true);
  }

  function openEdit(row) {
    setEditing(row);
    setForm({ codigo: row.codigo || "", nombre: row.nombre || "", tipo_cambio: row.tipo_cambio || "", estado: Boolean(row.estado) });
    setErrors({});
    setModalOpen(true);
  }

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : value.toUpperCase() }));
    setErrors((current) => ({ ...current, [name]: "" }));
  }

  function validate() {
    const nextErrors = validateRequiredFields(form, ["codigo", "nombre", "tipo_cambio"]);

    if (!nextErrors.tipo_cambio && !isPositiveNumber(form.tipo_cambio)) {
      nextErrors.tipo_cambio = "Debe ser mayor a cero";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!validate()) {
      notify("warning", "Revisa los datos de la moneda");
      return;
    }

    const payload = { ...form, tipo_cambio: String(form.tipo_cambio) };

    try {
      if (editing) {
        await currencyService.update(editing.id, payload);
        notify("success", "Moneda actualizada");
      } else {
        await currencyService.create(payload);
        notify("success", "Moneda creada");
      }

      setModalOpen(false);
      loadData();
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  async function confirmDelete() {
    try {
      await currencyService.remove(deleting.id);
      notify("success", "Moneda eliminada");
      setDeleting(null);
      loadData();
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  const columns = [
    { key: "id", label: "ID" },
    { key: "codigo", label: "Codigo" },
    { key: "nombre", label: "Nombre" },
    { key: "tipo_cambio", label: "Tipo cambio" },
    { key: "estado", label: "Estado", render: (row) => (row.estado ? "Activo" : "Inactivo") }
  ];

  return (
    <section>
      <PageHeader
        title="Monedas"
        subtitle="Tipos de cambio para ventas internacionales"
        action={
          <button className="btn primary" type="button" onClick={openCreate}>
            <Plus size={18} />
            Nueva moneda
          </button>
        }
      />
      <DataTable columns={columns} rows={rows} onEdit={openEdit} onDelete={setDeleting} />
      {modalOpen && (
        <Modal title={editing ? "Editar moneda" : "Crear moneda"} onClose={() => setModalOpen(false)}>
          <form className="form-grid" onSubmit={handleSubmit}>
            <FormField label="Codigo" name="codigo" value={form.codigo} onChange={handleChange} error={errors.codigo} />
            <FormField label="Nombre" name="nombre" value={form.nombre} onChange={handleChange} error={errors.nombre} />
            <FormField label="Tipo de cambio" name="tipo_cambio" type="number" value={form.tipo_cambio} onChange={handleChange} error={errors.tipo_cambio} />
            <label className="check-field">
              <input type="checkbox" name="estado" checked={form.estado} onChange={handleChange} />
              Activo
            </label>
            <button className="btn primary full" type="submit">
              Guardar
            </button>
          </form>
        </Modal>
      )}
      {deleting && (
        <Modal title="Confirmar eliminacion" onClose={() => setDeleting(null)}>
          <ConfirmBox message={`Eliminar moneda ${deleting.codigo}?`} onConfirm={confirmDelete} onCancel={() => setDeleting(null)} />
        </Modal>
      )}
    </section>
  );
}

export default CurrencyPage;
