// GitHub Pages copy only: what the demo's API routes use from next/server.
export type NextRequest = Request & { nextUrl: URL };
export const NextResponse = {
  json(body: any, init: ResponseInit = {}) {
    return new Response(JSON.stringify(body), { ...init, headers: { "Content-Type": "application/json", ...(init.headers || {}) } });
  },
};
