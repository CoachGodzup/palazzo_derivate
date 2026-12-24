import { vi } from "vitest";

/** `localStorage` e `sessionStorage` in memoria: i test unitari girano in Node. */
export function useMemoryStorage(): void {
  vi.stubGlobal("localStorage", memoryStorage());
  vi.stubGlobal("sessionStorage", memoryStorage());
}

/** Come nel browser, le chiavi salvate si vedono con `Object.keys`; i metodi no. */
function memoryStorage(): Storage {
  const methods = {
    getItem: (key: string) => (Object.hasOwn(storage, key) ? storage[key] : null),
    setItem: (key: string, value: string) => {
      storage[key] = value;
    },
    removeItem: (key: string) => {
      Reflect.deleteProperty(storage, key);
    },
    clear: () => {
      for (const key of Object.keys(storage)) Reflect.deleteProperty(storage, key);
    },
  };
  const storage = Object.create(methods) as Record<string, string>;
  return storage as unknown as Storage;
}
