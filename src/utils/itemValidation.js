import { DATA_DICTIONARY, getFieldRule } from '../constants/dataDictionary';

function hasText(v) {
  return typeof v === 'string' && v.trim().length > 0;
}

function toNumberMaybe(v) {
  if (v === null || v === undefined) return null;
  const s = String(v).trim();
  if (!s) return null;
  const n = Number(s.replace(',', '.'));
  return Number.isFinite(n) ? n : NaN;
}

function tSafe(t, key, options, fallback) {
  if (typeof t !== 'function') return fallback;
  const res = t(key, options);
  if (typeof res === 'string' && res !== key) return res;
  return fallback;
}

function requiredMessage(t, fieldLabel) {
  return tSafe(t, 'validation.required', { field: fieldLabel }, `${fieldLabel} is required`);
}

function invalidNumberMessage(t, fieldLabel) {
  return tSafe(t, 'validation.invalidNumber', { field: fieldLabel }, `${fieldLabel} is invalid`);
}

function numberRangeMessage(t, fieldLabel, min, max) {
  return tSafe(
    t,
    'validation.numberRange',
    { field: fieldLabel, min, max },
    `${fieldLabel} must be between ${min}-${max}`
  );
}

function invalidYearMessage(t, fieldLabel) {
  return tSafe(
    t,
    'validation.invalidYear',
    { field: fieldLabel },
    `${fieldLabel} must be 4 digits`
  );
}

function yearRangeMessage(t, fieldLabel, min, max) {
  return tSafe(
    t,
    'validation.yearRange',
    { field: fieldLabel, min, max },
    `${fieldLabel} must be between ${min}-${max}`
  );
}

function validateYear({ t, value, fieldLabel, minYear = 1800, maxYear }) {
  const raw = String(value ?? '').trim();
  if (!raw) return [];
  if (!/^\d{4}$/.test(raw)) return [invalidYearMessage(t, fieldLabel)];
  const y = Number(raw);
  const max = maxYear ?? new Date().getFullYear() + 1;
  if (!Number.isFinite(y) || y < minYear || y > max) {
    return [yearRangeMessage(t, fieldLabel, minYear, max)];
  }
  return [];
}

function validateNumberRange({ t, value, fieldLabel, min, max }) {
  const n = toNumberMaybe(value);
  if (n === null) return [];
  if (Number.isNaN(n)) return [invalidNumberMessage(t, fieldLabel)];
  if (typeof min === 'number' && n < min)
    return [numberRangeMessage(t, fieldLabel, min, max ?? 'max')];
  if (typeof max === 'number' && n > max)
    return [numberRangeMessage(t, fieldLabel, min ?? 'min', max)];
  return [];
}

function validateNonNegativeNumber({ t, value, fieldLabel }) {
  return validateNumberRange({ t, value, fieldLabel, min: 0 });
}

export function validateItem(category, data, t) {
  const it = data && typeof data === 'object' ? data : {};
  const errors = [];

  const add = (field, message) => {
    errors.push({ field, message });
  };

  const getLabel = (key, fallback) => tSafe(t, key, undefined, fallback);

  const dict = DATA_DICTIONARY[category];
  const fieldList = Array.isArray(dict?.fields) ? dict.fields : [];
  fieldList.forEach((fieldId) => {
    const rule = getFieldRule(category, fieldId);
    if (!rule) return;
    const label = getLabel(rule.labelKey, fieldId);
    if (rule.required && !hasText(it[fieldId])) {
      add(fieldId, requiredMessage(t, label));
      return;
    }
    if (rule.validate === 'year') {
      validateYear({ t, value: it[fieldId], fieldLabel: label }).forEach((m) => add(fieldId, m));
      return;
    }
    if (rule.validate === 'range') {
      validateNumberRange({
        t,
        value: it[fieldId],
        fieldLabel: label,
        min: rule.min,
        max: rule.max,
      }).forEach((m) => add(fieldId, m));
      return;
    }
    if (rule.validate === 'nonNegative') {
      validateNonNegativeNumber({ t, value: it[fieldId], fieldLabel: label }).forEach((m) =>
        add(fieldId, m)
      );
    }
  });

  return { valid: errors.length === 0, errors };
}

export function formatValidationErrorsForAlert(errors, t) {
  const title = tSafe(t, 'validation.fixTitle', undefined, 'Please check the fields');
  const lines = (Array.isArray(errors) ? errors : []).map((e) => e?.message).filter(Boolean);
  const bullet = '\u2022';
  const body = lines.length ? `${bullet} ${lines.join(`\n${bullet} `)}` : '';
  return { title, body };
}
