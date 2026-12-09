/** Zero-dependency observer. */
export class EventEmitter {
  #handlers = new Map();

  on(event, fn) {
    if (!this.#handlers.has(event)) this.#handlers.set(event, new Set());
    this.#handlers.get(event).add(fn);
    return () => this.off(event, fn);
  }

  once(event, fn) {
    const off = this.on(event, (...args) => { off(); fn(...args); });
    return off;
  }

  off(event, fn) {
    this.#handlers.get(event)?.delete(fn);
  }

  emit(event, payload) {
    for (const fn of [...(this.#handlers.get(event) ?? [])]) {
      try { fn(payload); } catch (err) { console.error(`[EventEmitter] handler for "${event}" threw:`, err); }
    }
  }
}
