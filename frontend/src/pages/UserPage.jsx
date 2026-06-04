import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import DataTable from "../components/DataTable.jsx";
import Modal from "../components/Modal.jsx";
import FormField from "../components/FormField.jsx";
import ConfirmBox from "../components/ConfirmBox.jsx";
import { userService } from "../services/userService";
import { getErrorMessage } from "../services/errorService";
import { useNotification } from "../context/NotificationContext";
import { isEmail, validateRequiredFields } from "../utils/validators";
import { normalizeList } from "../utils/formatters";

function UserPage() {
  const { notify } = useNotification();
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState({ nombre: "", correo: "", telefono: "", direccion: "", password: "", rol: "CLIENTE", estado: true });
  const [errors, setErrors] = useState({});
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  async function loadData() {
    try {
      const data = await userService.list();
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
    setForm({ nombre: "", correo: "", telefono: "", direccion: "", password: "", rol: "CLIENTE", estado: true });
    setErrors({});
    setModalOpen(true);
  }

  function openEdit(row) {
    setEditing(row);
    setForm({ nombre: row.nombre || "", correo: row.correo || "", telefono: row.telefono || "", direccion: row.direccion || "", password: "", rol: row.rol || "CLIENTE", estado: Boolean(row.estado) });
    setErrors({});
    setModalOpen(true);
  }

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
    setErrors((current) => ({ ...current, [name]: "" }));
  }

  function validate() {
    const required = editing ? ["nombre", "correo", "rol"] : ["nombre", "correo", "password", "rol"];
    const nextErrors = validateRequiredFields(form, required);

    if (!nextErrors.correo && !isEmail(form.correo)) {
      nextErrors.correo = "Correo no valido";
    }

    if (!editing && form.password.length < 6) {
      nextErrors.password = "Minimo 6 caracteres";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!validate()) {
      notify("warning", "Revisa los datos del usuario");
      return;
    }

    const payload = { ...form };

    if (editing && !payload.password) {
      delete payload.password;
    }

    try {
      if (editing) {
        await userService.update(editing.id, payload);
        notify("success", "Usuario actualizado");
      } else {
        await userService.create(payload);
        notify("success", "Usuario creado");
      }

      setModalOpen(false);
      loadData();
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  async function confirmDelete() {
    try {
      await userService.remove(deleting.id);
      notify("success", "Usuario eliminado");
      setDeleting(null);
      loadData();
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  const roleOptions = [
    { value: "ADMIN", label: "ADMIN" },
    { value: "CLIENTE", label: "CLIENTE" },
    { value: "LOGISTICA", label: "LOGISTICA" }
  ];

  const columns = [
    { key: "id", label: "ID" },
    { key: "nombre", label: "Nombre" },
    { key: "correo", label: "Correo" },
    { key: "telefono", label: "Telefono" },
    { key: "rol", label: "Rol" },
    { key: "estado", label: "Estado", render: (row) => (row.estado ? "Activo" : "Inactivo") }
  ];

  return (
    <section>
      <PageHeader
        title="Usuarios"
        subtitle="Administracion de cuentas y roles"
        action={
          <button className="btn primary" type="button" onClick={openCreate}>
            <Plus size={18} />
            Nuevo usuario
          </button>
        }
      />
      <DataTable columns={columns} rows={rows} onEdit={openEdit} onDelete={setDeleting} />
      {modalOpen && (
        <Modal title={editing ? "Editar usuario" : "Crear usuario"} onClose={() => setModalOpen(false)}>
          <form className="form-grid two" onSubmit={handleSubmit}>
            <FormField label="Nombre" name="nombre" value={form.nombre} onChange={handleChange} error={errors.nombre} />
            <FormField label="Correo" name="correo" type="email" value={form.correo} onChange={handleChange} error={errors.correo} />
            <FormField label="Telefono" name="telefono" value={form.telefono} onChange={handleChange} />
            <FormField label="Direccion" name="direccion" value={form.direccion} onChange={handleChange} />
            <FormField label="Contrasena" name="password" type="password" value={form.password} onChange={handleChange} error={errors.password} />
            <FormField label="Rol" name="rol" type="select" value={form.rol} onChange={handleChange} options={roleOptions} error={errors.rol} />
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
          <ConfirmBox message={`Eliminar usuario ${deleting.correo}?`} onConfirm={confirmDelete} onCancel={() => setDeleting(null)} />
        </Modal>
      )}
    </section>
  );
}

export default UserPage;
