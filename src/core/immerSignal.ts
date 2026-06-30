import { Signal } from "./signal";

type Draft<T> = T extends object ? T : never;
type Updater<T> = (draft: Draft<T>) => void;

/**
 * Неглубокая структурная копия: клонируем только корень. Для глубоко
 * вложенных структур юзер либо вызывает update() на каждом уровне отдельно,
 * либо берёт proxyAtom (deep reactivity).
 */
export class ImmerSignal<T extends object> extends Signal<T> {
  /**
   * update(draft => { draft.x = 1 }) — мутируешь draft, под капотом
   * собирается новый объект и летит в set(), подписчики получают
   * новую ссылку (важно для React/любого immutable-friendly кода).
   */
  update(updater: Updater<T>): void {
    const current = this.get();
    const clone: any = Array.isArray(current)
      ? [...(current as any)]
      : { ...current };

    const draft = new Proxy(clone, {
      set(target, key, value) {
        target[key] = value;
        return true;
      },
      deleteProperty(target, key) {
        delete target[key];
        return true;
      },
    });

    updater(draft as Draft<T>);
    this.set(clone as T);
  }

  /** Точечный патч без функции-draft — для простых случаев */
  patch(partial: Partial<T>): void {
    this.set({ ...this.get(), ...partial });
  }
}

export function objectAtom<T extends object>(initialValue: T): ImmerSignal<T> {
  return new ImmerSignal(initialValue);
}
