export function normalizeList(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(data?.data)) return data.data;
  if (data && typeof data === "object" && Array.isArray(data.items)) return data.items;
  return [];
}

export function formatMoney(value) {
  return Number(value || 0).toFixed(2);
}

export function formatDate(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString();
}

export function displayValue(value) {
  if (value === null || value === undefined || value === "") return "-";
  if (typeof value === "boolean") return value ? "Activo" : "Inactivo";
  if (typeof value === "object") return value.nombre || value.codigo || value.tracking || value.id || "-";
  return String(value);
}

export function downloadBlob(blob, filename) {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

export function toOptions(items, valueKey, labelKey) {
  return normalizeList(items).map((item) => ({
    value: item[valueKey],
    label: typeof labelKey === "function" ? labelKey(item) : item[labelKey]
  }));
}
