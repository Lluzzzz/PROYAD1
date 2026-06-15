export function getErrorMessage(error) {
  if (!error) return "Ocurrio un error inesperado";
  if (error.message && !error.response) return cleanText(error.message);
  const data = error.response?.data;
  if (!data) return "No se pudo completar la accion";
  if (data instanceof Blob) return "El backend devolvio una respuesta no valida";
  if (typeof data === "string") return cleanText(data);
  if (data.detail) return cleanText(data.detail);
  if (data.error) return cleanText(data.error);
  if (Array.isArray(data.non_field_errors)) return data.non_field_errors.join(" ");
  const key = Object.keys(data)[0];
  if (!key) return "No se pudo completar la accion";
  const value = data[key];
  if (Array.isArray(value)) return `${key}: ${value.join(" ")}`;
  if (typeof value === "string") return `${key}: ${cleanText(value)}`;
  return `${key}: dato invalido`;
}

export function cleanText(value) {
  const text = String(value || "");
  if (text.includes("<!DOCTYPE") || text.includes("<html") || text.includes("Traceback") || text.length > 600) {
    if (text.includes("/api/cart/")) return "La ruta del carrito no existe en el backend. Verifica que /api/cart/ y /api/cart-items/ esten registrados en orders/urls.py.";
    if (text.includes("/api/checkout/")) return "El checkout fallo en el backend. Revisa la relacion entre direccion, pais e impuestos.";
    return "El backend devolvio una pagina de error. Revisa la consola de Django para ver el detalle.";
  }
  return text;
}
