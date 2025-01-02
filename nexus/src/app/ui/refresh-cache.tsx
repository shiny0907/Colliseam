"use client";
import { useEffect } from "react";
export default function RefreshCache({ check }: { check: () => Promise<void> }) {
    useEffect(() => {
        const onFocus = () => check();

        window.addEventListener("focus", onFocus);

        return () => window.removeEventListener("focus", onFocus);
    });

    return null;
}
