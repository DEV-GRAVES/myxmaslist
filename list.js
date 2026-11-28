export const STORAGE_KEY = 'chris-xmas-list-v1';

export function validUrl(value) {
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password;
  } catch {
    return false;
  }
}

export function suggestions(value) {
  if (!validUrl(value)) throw new Error('Please enter a valid http or https product link.');
  const url = new URL(value);
  const store = url.hostname.replace(/^www\./i, '');
  const part = url.pathname.split('/').filter(Boolean).pop() || '';
  let name = part;
  try { name = decodeURIComponent(part); } catch { /* Keep the original path if it isn't valid encoding. */ }
  name = name.replace(/\.[a-z0-9]{1,5}$/i, '').replace(/[-_+]+/g, ' ').trim();
  return {
    name: name ? name.slice(0, 200) : '',
    store: store.slice(0, 200),
    notes: `Compare the price at ${store} with other retailers, and check stock, delivery dates, and any current promo codes before ordering.`
  };
}

export function normalizeItems(value) {
  if (!Array.isArray(value) || value.length > 200) throw new Error('This list is invalid or too large.');
  return value.map(item => {
    if (!item || typeof item !== 'object' || !validUrl(item.url) || typeof item.name !== 'string' || !item.name.trim()) {
      throw new Error('This list contains an invalid item.');
    }
    const limits = { url: 8192, name: 200, store: 200, cost: 100, description: 2000, notes: 4000 };
    const result = {};
    for (const [key, limit] of Object.entries(limits)) {
      const field = item[key] ?? '';
      if (typeof field !== 'string' || field.length > limit) throw new Error('This list contains an invalid item.');
      result[key] = field.trim();
    }
    return result;
  });
}

export function encodeList(items) {
  return encodeURIComponent(JSON.stringify(normalizeItems(items)));
}

export function decodeList(value) {
  if (value.length > 100000) throw new Error('This shared list is too large.');
  try {
    return normalizeItems(JSON.parse(decodeURIComponent(value)));
  } catch {
    throw new Error('This shared list is invalid or too large.');
  }
}
