// src/utils/tags.js

export function parseTags(text) {
  if (typeof text !== 'string') return [];
  return Array.from(
    new Set(
      text
        .split(/[;,]/)
        .map((s) => s.trim())
        .filter(Boolean)
    )
  );
}

export function stringifyTags(arr) {
  const a = Array.isArray(arr) ? arr.filter(Boolean).map(String) : [];
  return a.join('; ');
}
