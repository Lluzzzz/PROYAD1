import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import DataTable from "../components/DataTable.jsx";
import Modal from "../components/Modal.jsx";
import FormField from "../components/FormField.jsx";
import ConfirmBox from "../components/ConfirmBox.jsx";
import { categoryService } from "../services/catalogService";
import { getErrorMessage } from "../services/errorService";
import { useNotification } from "../context/NotificationContext";
import { validateRequiredFields } from "../utils/validators";
import { normalizeList } from "../utils/formatters";

function CategoryPage() {
  const { notify } = useNotification();
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState({ nombre: "", descripcion: "", estado: true });
  const [errors, setErrors] = useState({});
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  async function loadData() {
    try {
      const data = await categoryService.list();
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
    setForm({ nombre: "", descripcion: "", estado: true });
    setErrors({});
    setModalOpen(true);
  }

  function openEdit(row) {
    setEditing(row);
    setForm({ nombre: row.nombre || "", descripcion: row.descripcion || "", estado: Boolean(row.estado) });
    setErrors({});
    setModalOpen(true);
  }

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
    setErrors((current) => ({ ...current, [name]: "" }));
  }

  function validate() {
    const nextErrors = validateRequiredFields(form, ["nombre"]);
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!validate()) {
      notify("warning", "Completa los datos requeridos");
      return;
    }

    try {
      if (editing) {
        await categoryService.update(editing.id, form);
        notify("success", "Categoria actualizada");
      } else {
        await categoryService.create(form);
        notify("success", "Categoria creada");
      }

      setModalOpen(false);
      loadData();
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  async function confirmDelete() {
    try {
      await categoryService.remove(deleting.id);
      notify("success", "Categoria eliminada");
      setDeleting(null);
      loadData();
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  const columns = [
    { key: "id", label: "ID" },
    { key: "nombre", label: "Nombre" },
    { key: "descripcion", label: "Descripcion" },
    { key: "estado", label: "Estado", render: (row) => (row.estado ? "Activo" : "Inactivo") }
  ];

  return (
    <section>
      <PageHeader
        title="Categorias"
        subtitle="Gestion del catalogo de productos"
        action={
          <button className="btn primary" type="button" onClick={openCreate}>
            <Plus size={18} />
            Nueva categoria
          </button>
        }
      />
      <DataTable columns={columns} rows={rows} onEdit={openEdit} onDelete={setDeleting} />
      {modalOpen && (
        <Modal title={editing ? "Editar categoria" : "Crear categoria"} onClose={() => setModalOpen(false)}>
          <form className="form-grid" onSubmit={handleSubmit}>
            <FormField label="Nombre" name="nombre" value={form.nombre} onChange={handleChange} error={errors.nombre} />
            <FormField label="Descripcion" name="descripcion" type="textarea" value={form.descripcion} onChange={handleChange} />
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
          <ConfirmBox message={`Eliminar categoria ${deleting.nombre}?`} onConfirm={confirmDelete} onCancel={() => setDeleting(null)} />
        </Modal>
      )}
    </section>
  );
}

export default CategoryPage;
