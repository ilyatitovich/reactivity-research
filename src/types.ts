export type Listener<T> = (
  nextValue: T,
  prevValue?: T,
  changedKey?: string,
) => void;
export type Unsubscribe = () => void;

/**
 * Минимальный контракт стора — совместим со Svelte store contract
 * (subscribe возвращает/принимает функцию отписки) и легко адаптируется
 * под useSyncExternalStore (React) и customRef (Vue).
 */
export interface ReadableSignal<T> {
  get(): T;
  subscribe(listener: Listener<T>): Unsubscribe;
}

export interface WritableSignal<T> extends ReadableSignal<T> {
  set(value: T): void;
}
