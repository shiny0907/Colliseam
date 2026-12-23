"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { storageUrl } from "@/ui/ds";

// One project in the side rail: its icon, or its first letter when it has none.
export default function ProjectItem({ name, image, active }) {
  const [href, setHref] = useState(`/project/${name}`);
  const [broken, setBroken] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("projectStorage") || "{}")[name]?.currentRoute;
      if (saved) setHref(saved);
    } catch {}
  }, [name]);

  const hasImage = image && !String(image).includes("default.jpg") && !broken;

  return (
    <Link
      href={href}
      aria-label={name}
      draggable="false"
      onDragStart={(e) => e.preventDefault()}
      className={`block size-11 overflow-hidden rounded-xl ring-2 transition ${active ? "ring-primary" : "ring-transparent hover:ring-white/30"}`}
    >
      {hasImage ? (
        <img
          src={storageUrl("projects", `${name}/${image}`)}
          alt=""
          onError={() => setBroken(true)}
          className="pointer-events-none size-full select-none bg-blackLight object-cover"
          draggable="false"
        />
      ) : (
        <span className="flex size-full items-center justify-center bg-blackLight text-base font-bold text-white">{name?.[0]?.toUpperCase()}</span>
      )}
    </Link>
  );
}
