// Something that changes outside React: components follow it with useSyncExternalStore, other
// code with subscribe, and the module that changes it calls notify.
export function createSignal() {
  const listeners = new Set<() => void>()
  return {
    subscribe: (listener: () => void) => {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
    notify: () => { for (const listener of listeners) listener() },
  }
}
