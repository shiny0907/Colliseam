"use client";
// GitHub Pages copy only: answers the app's /api/... calls in the browser, from the demo's own routes,
// and remembers when the visitor signs out so they aren't signed back in on the next page.
import { BASE } from "./base";
import * as messages from "@/demo-api/messages/route";
import * as discussions from "@/demo-api/discussions/route";
import * as categories from "@/demo-api/projects/categories/route";

const ROUTES: Record<string, any> = { "/api/messages": messages, "/api/discussions": discussions, "/api/projects/categories": categories };

async function api(path: string, req: Request) {
  const mod = ROUTES[path.replace(/\/$/, "")];
  const fn = mod && mod[req.method];
  if (!fn) return new Response(JSON.stringify(path.includes("search-repos") ? { repos: [], items: [] } : {}), { headers: { "Content-Type": "application/json" } });
  (req as any).nextUrl = new URL(req.url);
  try {
    return await fn(req);
  } catch (e: any) {
    console.error(e);
    return new Response(JSON.stringify({ error: String(e?.message || e) }), { status: 500, headers: { "Content-Type": "application/json" } });
  }
}

if (typeof window !== "undefined" && !(window as any).__demoFetch) {
  (window as any).__demoFetch = true;
  const orig = window.fetch.bind(window);
  window.fetch = async (input: any, init?: RequestInit) => {
    const raw = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    const url = new URL(raw, window.location.href);
    if (url.origin === window.location.origin) {
      const path = url.pathname.startsWith(BASE + "/") ? url.pathname.slice(BASE.length) : url.pathname;
      if (path.startsWith("/api/")) return api(path, new Request(url, init ?? (input instanceof Request ? input : undefined)));
      if (path.startsWith("/sb/auth/v1/logout")) localStorage.setItem("demo-signed-out", "1");
      if (path.startsWith("/sb/auth/v1/token") || path.startsWith("/sb/auth/v1/signup")) localStorage.removeItem("demo-signed-out");
    }
    return orig(input, init);
  };
  // no live updates in the demo: the database's live connection waits quietly instead of failing again and again
  const RealWS = window.WebSocket;
  class QuietSocket extends EventTarget {
    static CONNECTING = 0; static OPEN = 1; static CLOSING = 2; static CLOSED = 3;
    readyState = 0; url: string; protocol = ""; extensions = ""; bufferedAmount = 0; binaryType = "blob";
    onopen = null; onclose = null; onerror = null; onmessage = null;
    constructor(url: string) { super(); this.url = url; }
    send() {}
    close() { this.readyState = 3; }
  }
  (window as any).WebSocket = function (url: any, protocols?: any) {
    if (String(url).includes("/sb/realtime")) return new QuietSocket(String(url));
    return new RealWS(url, protocols);
  } as any;
  Object.assign((window as any).WebSocket, { CONNECTING: 0, OPEN: 1, CLOSING: 2, CLOSED: 3, prototype: RealWS.prototype });
  // a redirect() from code that used to run on the server
  window.addEventListener("unhandledrejection", (e) => {
    const d = String(e.reason?.digest || "");
    if (d.startsWith("NEXT_REDIRECT")) {
      e.preventDefault();
      window.location.assign(BASE + (d.split(";")[2] || "/home"));
    }
  });
}

export default function Boot() {
  return null;
}
