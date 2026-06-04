export function getErrorMessage(error) {
  if (!error) {
    return "Ocurrio un error inesperado";
  }

  if (error.message && !error.response) {
    return error.message;
  }

  const data = error.response?.data;

  if (!data) {
    return "Ocurrio un error inesperado";
  }

  if (typeof data === "string") {
    return data;
  }

  if (data.detail) {
    return data.detail;
  }

  if (data.non_field_errors && Array.isArray(data.non_field_errors)) {
    return data.non_field_errors.join(" ");
  }

  const keys = Object.keys(data);

  if (keys.length > 0) {
    const firstKey = keys[0];
    const value = data[firstKey];

    if (Array.isArray(value)) {
      return `${firstKey}: ${value.join(" ")}`;
    }

    if (typeof value === "string") {
      return `${firstKey}: ${value}`;
    }

    if (typeof value === "object") {
      return `${firstKey}: Datos invalidos`;
    }
  }

  return "No se pudo completar la accion";
}
