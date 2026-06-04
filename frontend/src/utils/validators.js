export function isEmpty(value) {
  return value === undefined || value === null || String(value).trim() === "";
}

export function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value).trim());
}

export function isPositiveNumber(value) {
  const numberValue = Number(value);
  return !Number.isNaN(numberValue) && numberValue > 0;
}

export function isZeroOrPositiveNumber(value) {
  const numberValue = Number(value);
  return !Number.isNaN(numberValue) && numberValue >= 0;
}

export function isPositiveInteger(value) {
  const numberValue = Number(value);
  return Number.isInteger(numberValue) && numberValue > 0;
}

export function validateRequiredFields(payload, fields) {
  const errors = {};

  fields.forEach((field) => {
    if (isEmpty(payload[field])) {
      errors[field] = "Campo obligatorio";
    }
  });

  return errors;
}
