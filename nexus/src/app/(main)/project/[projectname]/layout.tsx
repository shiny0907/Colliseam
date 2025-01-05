"use server";
import { VisibilityProvider } from "@/app/(main)/ui/statemanagement/VisibilityContext";
import React from "react";

export default async function Layout({ children }: { children: React.ReactNode }) {
    return <VisibilityProvider>{children}</VisibilityProvider>;
}
