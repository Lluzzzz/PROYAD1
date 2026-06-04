import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import DataTable from "../components/DataTable.jsx";
import Modal from "../components/Modal.jsx";
import FormField from "../components/FormField.jsx";
import ConfirmBox from "../components/ConfirmBox.jsx";
import { addressService } from "../services/orderService";
import { getErrorMessage } from "../services/errorService";
import { useNotification } from "../context/NotificationContext";
import { validateRequiredFields } from "../utils/validators";
import { normalizeList } from "../utils/formatters";

function AddressPage() {
  const { notify } = useNotification();
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState({ pais: "", ciudad: "", direccion: "", codigo_postal: "", telefono: "", estado: true });
  const [errors, setErrors] = useState({});
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  async function loadData() {
    try {
      const data = await addressService.list();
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
    setForm({ pais: "", ciudad: "", direccion: "", codigo_postal: "", telefono: "", estado: true });
    setErrors({});
    setModalOpen(true);
  }

  function openEdit(row) {
    setEditing(row);
    setForm({ pais: row.pais || "", ciudad: row.ciudad || "", direccion: row.direccion || "", codigo_postal: row.codigo_postal || "", telefono: row.telefono || "", estado: Boolean(row.estado) });
    setErrors({});
    setModalOpen(true);
  }

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
    setErrors((current) => ({ ...current, [name]: "" }));
  }

  function validate() {
    const nextErrors = validateRequiredFields(form, ["pais", "ciudad", "direccion", "telefono"]);

    if (!nextErrors.telefono && form.telefono.trim().length < 5) {
      nextErrors.telefono = "Telefono no valido";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!validate()) {
      notify("warning", "Completa la direccion");
      return;
    }

    try {
      if (editing) {
        await addressService.update(editing.id, form);
        notify("success", "Direccion actualizada");
      } else {
        await addressService.create(form);
        notify("success", "Direccion creada");
      }

      setModalOpen(false);
      loadData();
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  async function confirmDelete() {
    try {
      await addressService.remove(deleting.id);
      notify("success", "Direccion eliminada");
      setDeleting(null);
      loadData();
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  const columns = [
    { key: "id", label: "ID" },
    { key: "pais", label: "Pais" },
    { key: "ciudad", label: "Ciudad" },
    { key: "direccion", label: "Direccion" },
    { key: "telefono", label: "Telefono" },
    { key: "estado", label: "Estado", render: (row) => (row.estado ? "Activo" : "Inactivo") }
  ];

  return (
    <section>
      <PageHeader
        title="Direcciones"
        subtitle="Datos de entrega internacional"
        action={
          <button className="btn primary" type="button" onClick={openCreate}>
            <Plus size={18} />
            Nueva direccion
          </button>
        }
      />
      <DataTable columns={columns} rows={rows} onEdit={openEdit} onDelete={setDeleting} />
      {modalOpen && (
        <Modal title={editing ? "Editar direccion" : "Crear direccion"} onClose={() => setModalOpen(false)}>
          <form className="form-grid two" onSubmit={handleSubmit}>
            <FormField label="Pais" name="pais" value={form.pais} onChange={handleChange} error={errors.pais} />
            <FormField label="Ciudad" name="ciudad" value={form.ciudad} onChange={handleChange} error={errors.ciudad} />
            <FormField label="Direccion" name="direccion" value={form.direccion} onChange={handleChange} error={errors.direccion} />
            <FormField label="Codigo postal" name="codigo_postal" value={form.codigo_postal} onChange={handleChange} />
            <FormField label="Telefono" name="telefono" value={form.telefono} onChange={handleChange} error={errors.telefono} />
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
          <ConfirmBox message={`Eliminar direccion ${deleting.direccion}?`} onConfirm={confirmDelete} onCancel={() => setDeleting(null)} />
        </Modal>
      )}
    </section>
  );
}

export default AddressPage;
