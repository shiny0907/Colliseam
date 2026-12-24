// The address of a file in public/, with the site's base path in front (empty on the real site; the GitHub Pages
// demo build sets NEXT_PUBLIC_BASE_PATH to /Colliseam). Next adds it for <Link> and next/image, but not for a
// plain <img>, <video> or <source>.
export const asset = (path: string) => (process.env.NEXT_PUBLIC_BASE_PATH || "") + path;
