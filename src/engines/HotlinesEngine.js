const norm = (s) => String(s ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const digits = (s) => String(s ?? "").replace(/\D/g, "");

/** In-memory storage used when none is injected (a browser can pass localStorage-like). */
class MemoryStorage {
  #m = new Map();
  getItem(k) { return this.#m.get(k) ?? null; }
  setItem(k, v) { this.#m.set(k, String(v)); }
}

export class HotlinesEngine {
  constructor({ hotlines, categories, storage = new MemoryStorage() }) {
    this.hotlines = hotlines;
    this.categories = categories;
    this.storage = storage;
  }

  getCategories() { return this.categories; }
  getPriorityHotlines() { return this.hotlines.filter((h) => h.priority); }
  /** Primary banner (the national 911 line). */
  getPriorityHotline() { return this.hotlines.find((h) => h.priority && h.phone === "911") ?? this.getPriorityHotlines()[0] ?? null; }
  getById(id) { return this.hotlines.find((h) => h.id === id) ?? null; }

  /**
   * @param {{category?:string, query?:string, includePriority?:boolean}} opts
   * Search matches name, description, category label and the phone number (digits only).
   */
  getFiltered({ category = "ALL", query = "", includePriority = false } = {}) {
    const q = norm(query).trim();
    const qDigits = digits(query);
    const catLabel = Object.fromEntries(this.categories.map((c) => [c.id, norm(c.label)]));
    return this.hotlines.filter((h) => {
      if (!includePriority && h.priority) return false;
      if (category !== "ALL" && h.category !== category) return false;
      if (!q) return true;
      if (norm(`${h.name} ${h.description} ${catLabel[h.category] ?? ""}`).includes(q)) return true;
      return qDigits.length >= 3 && digits(h.phone).includes(qDigits);
    });
  }

  #savedIds() {
    try { return new Set(JSON.parse(this.storage.getItem("bb:savedHotlines") ?? "[]")); } catch { return new Set(); }
  }
  saveHotline(id) {
    if (!this.getById(id)) throw new RangeError(`Unknown hotline "${id}"`);
    const s = this.#savedIds(); s.add(id);
    this.storage.setItem("bb:savedHotlines", JSON.stringify([...s]));
  }
  unsaveHotline(id) {
    const s = this.#savedIds(); s.delete(id);
    this.storage.setItem("bb:savedHotlines", JSON.stringify([...s]));
  }
  getSavedHotlines() { const s = this.#savedIds(); return this.hotlines.filter((h) => s.has(h.id)); }

  /** Payload for a click-to-call action. Only `tel:` URIs are ever produced. */
  triggerCall(id) {
    const h = this.getById(id);
    if (!h) throw new RangeError(`Unknown hotline "${id}"`);
    if (!/^tel:\+?[0-9]+$/.test(h.dial)) throw new Error(`Hotline "${id}" has an invalid dial string`);
    return { id: h.id, name: h.name, number: h.phone, dial: h.dial };
  }
}
