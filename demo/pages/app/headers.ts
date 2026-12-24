// GitHub Pages copy only: next/headers, answered from the address bar.
import { BASE } from "./base";
export async function headers() {
  const path = typeof window === "undefined" ? "/" : window.location.pathname.slice(BASE.length) || "/";
  const search = typeof window === "undefined" ? "" : window.location.search.slice(1);
  const m = new Map([["x-current-path", path], ["x-current-searchparams", search]]);
  return { get: (k: string) => m.get(k.toLowerCase()) ?? null, has: (k: string) => m.has(k.toLowerCase()) };
}
export async function cookies() {
  return { get: () => undefined, getAll: () => [], set() {}, delete() {}, has: () => false };
}
