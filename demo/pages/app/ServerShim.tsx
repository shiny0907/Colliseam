"use client";
// GitHub Pages copy only: a page that the server used to build is built here, in the browser, instead.
// The page's function runs again when the address changes; a redirect or not-found it throws is followed.
import React, { Suspense, createContext, useContext, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { thenable } from "./params";

const Slot = createContext<React.ReactNode>(null);
function Children() {
  return <>{useContext(Slot)}</>;
}
const CHILD = <Children />;

function keyOf(v: any) {
  try {
    return JSON.stringify(v, (k, x) => (typeof x === "function" || (x && x.$$typeof) ? undefined : x));
  } catch {
    return "";
  }
}

function Inner({ fn, props }: { fn: (p: any) => any; props: any }) {
  const pathname = usePathname();
  const search = useSearchParams()?.toString() || "";
  const router = useRouter();
  const [node, setNode] = useState<React.ReactNode>(null);
  const run = useRef(0);
  const { children, ...rest } = props;
  const key = pathname + "?" + search + "|" + keyOf(rest);
  useEffect(() => {
    const n = ++run.current;
    const args: any = { ...rest, children: CHILD };
    if ("searchParams" in props) args.searchParams = thenable(Object.fromEntries(new URLSearchParams(search)));
    Promise.resolve()
      .then(() => fn(args))
      .then(
        (r) => {
          if (n === run.current) setNode(r);
        },
        (e) => {
          if (n !== run.current) return;
          const d = String((e && e.digest) || "");
          if (d.startsWith("NEXT_REDIRECT")) return router.replace(d.split(";")[2] || "/home");
          if (d.startsWith("NEXT_HTTP_ERROR_FALLBACK") || d === "NEXT_NOT_FOUND")
            return setNode(<div className="flex h-full items-center justify-center p-10 text-white/60">This page doesn&apos;t exist.</div>);
          console.error(e);
          setNode(null);
        },
      );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return <Slot.Provider value={children}>{node}</Slot.Provider>;
}

export function serverShim(fn: (p: any) => any, name: string) {
  function Shim(props: any) {
    return (
      <Suspense fallback={null}>
        <Inner fn={fn} props={props} />
      </Suspense>
    );
  }
  Shim.displayName = name;
  return Shim;
}
