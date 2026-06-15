export function isEmpty(value) {
  return value === undefined || value === null || String(value).trim() === "";
}

export function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value).trim());
}

export function isPositive(value) {
  const numberValue = Number(value);
  return !Number.isNaN(numberValue) && numberValue > 0;
}

export function isZeroPositive(value) {
  const numberValue = Number(value);
  return !Number.isNaN(numberValue) && numberValue >= 0;
}

export function requiredErrors(form, fields) {
  const errors = {};
  fields.forEach((field) => {
    if (isEmpty(form[field])) errors[field] = "Campo obligatorio";
  });
  return errors;
}
