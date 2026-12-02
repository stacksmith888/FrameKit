// A promise cache for item code, read with React's `use()` inside a Suspense boundary: each
// module is requested once per page, and coming back to an item renders without waiting.
const promises = new Map<string, Promise<unknown>>();

export function loadOnce<T>(key: string, load: () => Promise<T>): Promise<T> {
  let p = promises.get(key) as Promise<T> | undefined;
  if (!p) {
    p = load();
    promises.set(key, p);
    // A failed request may be retried later (e.g. after a network hiccup).
    p.catch(() => promises.delete(key));
  }
  return p;
}
