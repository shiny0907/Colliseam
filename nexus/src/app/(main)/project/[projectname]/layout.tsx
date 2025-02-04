import { VisibilityProvider } from "@/app/(main)/ui/statemanagement/VisibilityContext";
import React from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Colliseam",
  description: "Colliseam | Your Project Page",
};

export default async function Layout({ children }: { children: React.ReactNode }) {
  return <VisibilityProvider>{children}</VisibilityProvider>;
}
