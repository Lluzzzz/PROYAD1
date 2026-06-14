import { useState } from "react";

export default function FormCard({ fields = [], initial = {}, onSubmit, submitText = "Crear" }) {
  const [form, setForm] = useState(initial);
  const change = (key, value) => setForm({ ...form, [key]: value });
  return (
    <div className="formCard">
      {fields.map((field) => (
        <label key={field.name || field}>
          <span>{field.label || field}</span>
          {field.type === "select" ? (
            <select value={form[field.name] || ""} onChange={(e) => change(field.name, e.target.value)}>
              <option value="">Seleccione</option>
              {(field.options || []).map((op) => <option key={op.value} value={op.value}>{op.label}</option>)}
            </select>
          ) : (
            <input type={field.type || "text"} value={form[field.name || field] || ""} onChange={(e) => change(field.name || field, e.target.value)} />
          )}
        </label>
      ))}
      <button className="primary" onClick={() => onSubmit(form)}>{submitText}</button>
    </div>
  );
}
