function FormField({ label, name, value, onChange, type, error, placeholder, options, disabled }) {
  if (type === "select") {
    return (
      <label className="form-field">
        <span>{label}</span>
        <select name={name} value={value ?? ""} onChange={onChange} disabled={disabled}>
          <option value="">Seleccione</option>
          {options?.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {error && <small>{error}</small>}
      </label>
    );
  }

  if (type === "textarea") {
    return (
      <label className="form-field">
        <span>{label}</span>
        <textarea name={name} value={value ?? ""} onChange={onChange} placeholder={placeholder} disabled={disabled} />
        {error && <small>{error}</small>}
      </label>
    );
  }

  return (
    <label className="form-field">
      <span>{label}</span>
      <input name={name} type={type || "text"} value={value ?? ""} onChange={onChange} placeholder={placeholder} disabled={disabled} />
      {error && <small>{error}</small>}
    </label>
  );
}

export default FormField;
