"use server";
import React from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Colliseam",
  description: "Colliseam | Home",
};

export default async function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
