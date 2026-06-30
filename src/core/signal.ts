import type { Listener, Unsubscribe, WritableSignal } from "../types";

const listenerQueue: any[] = [];

// Current iteration index while draining the queue.
// Used to safely remove queued listeners during unsubscribe.
let lqIndex = 0;

// Tracks listeners already queued during an explicit batch()
// to avoid scheduling the same listener multiple times.
let batchSeen: Set<Listener<any>> | null = null;

// Queue layout:
// [listener, nextValue, prevValue, changedKey, listener, nextValue, ...]
const QUEUE_ITEMS_PER_LISTENER = 4;

// Iterate over the queue. The queue may grow while we're draining it,
// because listeners are allowed to update other signals.
export function drainQueue(): void {
  for (
    lqIndex = 0;
    lqIndex < listenerQueue.length;
    lqIndex += QUEUE_ITEMS_PER_LISTENER
  ) {
    listenerQueue[lqIndex](
      // listener
      listenerQueue[lqIndex + 1], // new value
      listenerQueue[lqIndex + 2], // old value
      listenerQueue[lqIndex + 3], // changed key (optional)
    );
  }

  // Reset the queue after all pending notifications have been delivered.
  listenerQueue.length = 0;
}

// Only the outermost batch owns the queue lifecycle.
// Nested batches reuse the same queue.
export function batch(fn: () => void): void {
  let outer = !batchSeen;
  if (outer) batchSeen = new Set();
  try {
    fn();
  } finally {
    if (outer) {
      try {
        // Flush all queued notifications once the outer batch completes.
        if (listenerQueue.length) drainQueue();
      } finally {
        batchSeen = null;
      }
    }
  }
}

/**
 * Basic reactive signal implementation. Compatible with Svelte store contract
 * (subscribe returns an unsubscribe function) and easily adaptable to
 * useSyncExternalStore (React) and customRef (Vue).
 */
export class Signal<T> implements WritableSignal<T> {
  private value: T;
  private listeners: Set<Listener<T>> = new Set();

  constructor(initialValue: T) {
    this.value = initialValue;
  }

  get listenerCount(): number {
    return this.listeners.size;
  }

  get(): T {
    return this.value;
  }

  set(next: T): void {
    const prev = this.value;
    if (Object.is(prev, next)) return;
    this.value = next;
    this.notify(prev);
  }

  subscribe(listener: Listener<T>): Unsubscribe {
    const unsub = this.listen(listener);
    listener(this.value);
    return unsub;
  }

  listen(listener: Listener<T>): Unsubscribe {
    this.listeners.add(listener);

    return () => {
      // Remove any queued notifications for this listener.
      // Without this, an unsubscribed listener could still be invoked
      // later if it was already waiting in the queue.
      for (
        let i = lqIndex + QUEUE_ITEMS_PER_LISTENER;
        i < listenerQueue.length;
      ) {
        if (listenerQueue[i] === listener) {
          listenerQueue.splice(i, QUEUE_ITEMS_PER_LISTENER);
        } else {
          i += QUEUE_ITEMS_PER_LISTENER;
        }
      }

      this.listeners.delete(listener);
    };
  }

  protected notify(prev: T, changedKey?: string): void {
    // Start draining only if this is the first notification.
    // If the queue is already being processed (or we're inside batch()),
    // just append new notifications.
    const runListenerQueue = !listenerQueue.length && !batchSeen;

    for (const listener of this.listeners) {
      // During an explicit batch(), ensure each listener is queued only once.
      if (batchSeen?.has(listener)) continue;
      batchSeen?.add(listener);
      listenerQueue.push(
        listener,
        this.value,
        prev,

        // changedKey is only meaningful for immediate notifications.
        // Inside batch() multiple updates may be merged together.
        batchSeen ? undefined : changedKey,
      );
    }

    // Process notifications immediately unless we're inside batch().
    if (runListenerQueue) {
      drainQueue();
    }
  }
}

export function signal<T>(initialValue: T): Signal<T> {
  return new Signal(initialValue);
}
