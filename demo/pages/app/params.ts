"use client";
// GitHub Pages copy only: every page in a folder like [projectname] is built once, as "_", and the
// service worker hands that page out for any name. These read the real names from the address instead.
import { usePathname } from "next/navigation";
import { ROUTES } from "./routes";

const cache = new Map<string, any>();
export function thenable(obj: Record<string, string>) {
  const k = JSON.stringify(obj);
  let p = cache.get(k);
  if (!p) {
    p = Promise.resolve(obj);
    Object.assign(p, obj, { status: "fulfilled", value: obj });
    cache.set(k, p);
  }
  return p;
}
const plain = new Map<string, any>();
const same = (obj: Record<string, string>) => {
  const k = JSON.stringify(obj);
  if (!plain.has(k)) plain.set(k, obj);
  return plain.get(k);
};

function match(segs: string[], path: string[], exact: boolean) {
  if (exact ? path.length !== segs.length : path.length < segs.length) return null;
  const out: Record<string, string> = {};
  for (let i = 0; i < segs.length; i++) {
    if (segs[i].startsWith(":")) out[segs[i].slice(1)] = decodeURIComponent(path[i]);
    else if (segs[i] !== path[i]) return null;
  }
  return out;
}
const split = (p: string) => (p || "").split("/").filter(Boolean);

// the names for one page or layout, by the folders it sits in
export function useRouteParams(pattern: string) {
  return same(match(split(pattern), split(usePathname() || ""), false) || {});
}
// next/navigation's useParams, for any component
export function useParams<T = any>(): T {
  const path = split(usePathname() || "");
  for (const r of ROUTES) {
    const m = match(r.segs, path, true);
    if (m) return same(m) as T;
  }
  return same({}) as T;
}
