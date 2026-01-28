/**
 * Groups array items by a key function
 * @param {Array} arr - Array to group
 * @param {Function} keyFn - Function that returns grouping key for each item
 * @returns {Array} Array of {key, items} objects
 */
export function groupBy(arr, keyFn) {
  const map = new Map();
  for (const it of arr) {
    const k = keyFn(it);
    if (!k) continue;
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(it);
  }
  return [...map.entries()].map(([key, items]) => ({ key, items }));
}
