import type { Listener, Unsubscribe } from "../types";

const RAW = Symbol("signal-raw");

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    (Object.getPrototypeOf(value) === Object.prototype || Array.isArray(value))
  );
}

/**
 * Deep-reactive atom на Proxy: мутируешь поля напрямую
 * (state.value.user.name = 'x'), любое изменение — на любой глубине —
 * уведомляет подписчиков. Вложенные объекты оборачиваются лениво,
 * при первом обращении.
 */
export class ProxyAtom<T extends object> {
  private listeners: Set<Listener<T>> = new Set();
  private root: T;
  private proxyCache = new WeakMap<object, object>();

  constructor(initialValue: T) {
    this.root = this.wrap(initialValue);
  }

  /** Возвращает реактивный Proxy — мутируй его поля напрямую */
  get(): T {
    return this.root;
  }

  /** Полная замена значения — ведёт себя как обычный atom.set() */
  set(next: T): void {
    const prev = this.unwrap(this.root);
    this.proxyCache = new WeakMap();
    this.root = this.wrap(next);
    this.notify(this.root, prev as T);
  }

  subscribe(listener: Listener<T>): Unsubscribe {
    this.listeners.add(listener);
    listener(this.root, this.root);
    return () => this.listeners.delete(listener);
  }

  listen(listener: Listener<T>): Unsubscribe {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /** Достаёт обычный (не-проксированный) объект — снимает Proxy-обёртки рекурсивно */
  unwrap(value: T = this.root): T {
    return this.deepUnwrap(value);
  }

  private deepUnwrap<V>(value: V): V {
    if (!isPlainObject(value)) return value;
    const raw = (value as any)[RAW] ?? value;
    const result: any = Array.isArray(raw) ? [] : {};
    for (const key of Object.keys(raw)) {
      result[key] = this.deepUnwrap(raw[key]);
    }
    return result;
  }

  private notify(next: T, prev: T): void {
    for (const listener of this.listeners) {
      listener(next, prev);
    }
  }

  private wrap<V>(value: V): V {
    if (!isPlainObject(value)) return value;

    const cached = this.proxyCache.get(value as object);
    if (cached) return cached as V;

    const self = this;
    // NOTE: prevSnapshot делает deep-clone всего дерева на каждую мутацию —
    // O(n) от размера state. Ок для форм/настроек, плохо для больших
    // нормализованных стейтов с частыми мутациями в hot path.
    // TODO: при необходимости — diff только задетой ветки вместо полного clone.
    const handler: ProxyHandler<any> = {
      get(target, key, receiver) {
        if (key === RAW) return target;
        const result = Reflect.get(target, key, receiver);
        // ленивая обёртка вложенных объектов — реактивность на любой глубине
        return self.wrap(result);
      },
      set(target, key, value, receiver) {
        const prevSnapshot = self.unwrap(self.root);
        const ok = Reflect.set(target, key, value, receiver);
        self.notify(self.root, prevSnapshot as T);
        return ok;
      },
      deleteProperty(target, key) {
        const prevSnapshot = self.unwrap(self.root);
        const ok = Reflect.deleteProperty(target, key);
        self.notify(self.root, prevSnapshot as T);
        return ok;
      },
    };

    const proxy = new Proxy(value as object, handler);
    this.proxyCache.set(value as object, proxy);
    return proxy as V;
  }

  get listenerCount(): number {
    return this.listeners.size;
  }
}

export function proxyAtom<T extends object>(initialValue: T): ProxyAtom<T> {
  return new ProxyAtom(initialValue);
}
