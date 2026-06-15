import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import PageHeader from "./PageHeader.jsx";
import DataTable from "./DataTable.jsx";
import Modal from "./Modal.jsx";
import FormField from "./FormField.jsx";
import ConfirmBox from "./ConfirmBox.jsx";
import { getErrorMessage } from "../services/errorService";
import { useToast } from "../context/ToastContext.jsx";
import { normalizeList } from "../utils/formatters";
import { requiredErrors } from "../utils/validators";

function CrudPage({ title, subtitle, service, columns, fields, initialForm, required = [], mapPayload, loadOptions, canCreate = true, canEdit = true, canDelete = true, actions }) {
  const { notify } = useToast();
  const [rows, setRows] = useState([]);
  const [options, setOptions] = useState({});
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [open, setOpen] = useState(false);

  async function loadData() {
    try {
      const [data, optionData] = await Promise.all([
        service.list(),
        loadOptions ? loadOptions() : Promise.resolve({})
      ]);
      setRows(normalizeList(data));
      setOptions(optionData || {});
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function openCreate() {
    setEditing(null);
    setForm(initialForm);
    setErrors({});
    setOpen(true);
  }

  function openEdit(row) {
    const next = { ...initialForm };
    fields.forEach((field) => {
      const value = row[field.name] ?? row[`${field.name}_id`] ?? row[`${field.name}Id`] ?? "";
      if (value && typeof value === "object") {
        next[field.name] = value.id || "";
      } else {
        next[field.name] = value;
      }
    });
    if ("estado" in next) next.estado = Boolean(row.estado);
    setEditing(row);
    setForm(next);
    setErrors({});
    setOpen(true);
  }

  function change(event) {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
    setErrors((current) => ({ ...current, [name]: "" }));
  }

  function validate() {
    const nextErrors = requiredErrors(form, required);
    fields.forEach((field) => {
      if (field.validate) {
        const message = field.validate(form[field.name], form);
        if (message) nextErrors[field.name] = message;
      }
    });
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function submit(event) {
    event.preventDefault();
    if (!validate()) {
      notify("warning", "Revisa el formulario");
      return;
    }

    const payload = mapPayload ? mapPayload(form, editing) : form;

    try {
      if (editing) {
        await service.update(editing.id, payload);
        notify("success", "Registro actualizado");
      } else {
        await service.create(payload);
        notify("success", "Registro creado");
      }
      setOpen(false);
      loadData();
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  async function confirmDelete() {
    try {
      await service.remove(deleting.id);
      notify("success", "Registro eliminado");
      setDeleting(null);
      loadData();
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  return (
    <section>
      <PageHeader
        title={title}
        subtitle={subtitle}
        action={canCreate ? (
          <button type="button" className="btn primary" onClick={openCreate}>
            <Plus size={18} />
            Nuevo
          </button>
        ) : null}
      />

      <DataTable
        columns={columns}
        rows={rows}
        onEdit={canEdit ? openEdit : null}
        onDelete={canDelete ? setDeleting : null}
        actions={actions ? (row) => actions(row, loadData) : null}
      />

      {open && (
        <Modal title={editing ? `Editar ${title}` : `Crear ${title}`} onClose={() => setOpen(false)}>
          <form className="form-grid two" onSubmit={submit}>
            {fields.map((field) => (
              <FormField
                key={field.name}
                label={field.label}
                name={field.name}
                type={field.type}
                value={form[field.name]}
                onChange={change}
                options={field.options ? field.options(options) : field.staticOptions || []}
                error={errors[field.name]}
              />
            ))}
            {"estado" in form && (
              <label className="check-field">
                <input type="checkbox" name="estado" checked={Boolean(form.estado)} onChange={change} />
                Activo
              </label>
            )}
            <button type="submit" className="btn primary full">Guardar</button>
          </form>
        </Modal>
      )}

      {deleting && (
        <Modal title="Confirmar eliminacion" onClose={() => setDeleting(null)}>
          <ConfirmBox message="Eliminar este registro?" onCancel={() => setDeleting(null)} onConfirm={confirmDelete} />
        </Modal>
      )}
    </section>
  );
}

export default CrudPage;
