// Tiny persistence for Hearth Ledger. Edits a household makes to the
// calculator and planner are kept in localStorage when the browser allows
// it; when it does not (private mode, hosting limits), everything still
// works in memory for the session. Nothing is ever sent anywhere.

const memory = {};

export function load(key, fallback) {
  try {
    const raw = window.localStorage.getItem('hearth-ledger:' + key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return key in memory ? memory[key] : fallback;
  }
}

export function save(key, value) {
  try {
    window.localStorage.setItem('hearth-ledger:' + key, JSON.stringify(value));
  } catch {
    memory[key] = value;
  }
}
