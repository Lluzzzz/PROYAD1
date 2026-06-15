function FormField({ label, name, value, onChange, type = "text", options = [], error, disabled, placeholder }) {
  if (type === "select") {
    return (
      <label className="form-field">
        <span>{label}</span>
        <select name={name} value={value ?? ""} onChange={onChange} disabled={disabled}>
          <option value="">Seleccione</option>
          {options.map((item) => (
            <option key={item.value} value={item.value}>{item.label}</option>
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
        <textarea name={name} value={value ?? ""} onChange={onChange} disabled={disabled} placeholder={placeholder} />
        {error && <small>{error}</small>}
      </label>
    );
  }

  return (
    <label className="form-field">
      <span>{label}</span>
      <input name={name} type={type} value={value ?? ""} onChange={onChange} disabled={disabled} placeholder={placeholder} />
      {error && <small>{error}</small>}
    </label>
  );
}

export default FormField;
