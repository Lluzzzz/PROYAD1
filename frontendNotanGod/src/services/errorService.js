export function getErrorMessage(error) {
  if (!error) return "Ocurrio un error inesperado";
  if (error.message && !error.response) return error.message;
  const data = error.response?.data;
  if (!data) return "No se pudo completar la accion";
  if (typeof data === "string") {
    const lower = data.toLowerCase();
    if (lower.includes("<!doctype") || lower.includes("<html") || lower.includes("page not found")) {
      return "El backend no encontro esa ruta. Verifica que las urls de Django esten registradas.";
    }
    return data;
  }
  if (data.detail) return data.detail;
  if (Array.isArray(data.non_field_errors)) return data.non_field_errors.join(" ");
  const key = Object.keys(data)[0];
  if (!key) return "No se pudo completar la accion";
  const value = data[key];
  if (Array.isArray(value)) return `${key}: ${value.join(" ")}`;
  if (typeof value === "string") return `${key}: ${value}`;
  return `${key}: dato invalido`;
}
