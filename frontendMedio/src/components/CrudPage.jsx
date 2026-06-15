import { useEffect, useState } from "react";

function listData(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

function getValue(row, field) {
  const value = row?.[field];

  if (value === null || value === undefined || value === "") return "-";
  if (typeof value === "boolean") return value ? "Activo" : "Inactivo";
  if (typeof value === "object") return value.nombre || value.codigo || value.id || "-";

  return String(value);
}

export default function CrudPage({ title, service, fields }) {
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState({});
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    try {
      setLoading(true);
      setError("");
      const data = await service.list();
      setRows(listData(data));
    } catch (err) {
      setError(err?.response?.data?.detail || "Error al cargar datos");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setForm({});
    setEditing(null);
    load();
  }, [service]);

  function handleChange(field, value) {
    setForm((prev) => ({
      ...prev,
      [field]: value
    }));
  }

  function startEdit(row) {
    const nextForm = {};

    fields.forEach((field) => {
      const value = row[field];

      if (value && typeof value === "object") {
        nextForm[field] = value.id || "";
      } else {
        nextForm[field] = value ?? "";
      }
    });

    setEditing(row.id);
    setForm(nextForm);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditing(null);
    setForm({});
  }

  async function save() {
    try {
      setLoading(true);
      setError("");

      const payload = {};

      fields.forEach((field) => {
        if (form[field] !== undefined && form[field] !== "") {
          payload[field] = form[field];
        }
      });

      if (editing) {
        await service.update(editing, payload);
      } else {
        await service.create(payload);
      }

      setForm({});
      setEditing(null);
      await load();
    } catch (err) {
      const data = err?.response?.data;
      setError(
        typeof data === "string"
          ? data
          : data?.detail || JSON.stringify(data || "Error al guardar")
      );
    } finally {
      setLoading(false);
    }
  }

  async function remove(id) {
    const ok = window.confirm("Desea eliminar este registro?");
    if (!ok) return;

    try {
      setLoading(true);
      setError("");
      await service.remove(id);
      await load();
    } catch (err) {
      setError(err?.response?.data?.detail || "No se pudo eliminar");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page">
      <div className="pageHeader">
        <div>
          <h1>{title}</h1>
        </div>
        <button className="primaryButton" onClick={load} disabled={loading}>
          Actualizar
        </button>
      </div>

      {error && <div className="errorBox">{error}</div>}

      <section className="formCard">
        <div className="formGrid">
          {fields.map((field) => (
            <label key={field}>
              <span>{field.replaceAll("_", " ")}</span>
              <input
                value={form[field] ?? ""}
                onChange={(event) => handleChange(field, event.target.value)}
              />
            </label>
          ))}
          <button className="primaryButton" onClick={save} disabled={loading}>
            {editing ? "Actualizar" : "Crear"}
          </button>
          {editing && (
            <button className="secondaryButton" onClick={cancelEdit} disabled={loading}>
              Cancelar
            </button>
          )}
        </div>
      </section>

      <section className="tableCard">
        {loading && <p>Cargando...</p>}

        <table>
          <thead>
            <tr>
              <th>id</th>
              {fields.map((field) => (
                <th key={field}>{field.replaceAll("_", " ")}</th>
              ))}
              <th>estado</th>
              <th>acciones</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{row.id}</td>
                {fields.map((field) => (
                  <td key={field}>{getValue(row, field)}</td>
                ))}
                <td>{getValue(row, "estado")}</td>
                <td className="actions">
                  <button className="editButton" onClick={() => startEdit(row)}>
                    Editar
                  </button>
                  <button className="deleteButton" onClick={() => remove(row.id)}>
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
            {!loading && rows.length === 0 && (
              <tr>
                <td colSpan={fields.length + 3}>No existen registros</td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
    </main>
  );
}