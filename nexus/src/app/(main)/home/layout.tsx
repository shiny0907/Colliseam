"use server";
import React from "react";
import ActivitySideNav from "./components/ActivitySideNav";

export default async function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen w-full">
      <div className="flex-grow overflow-x-hidden">{children}</div>
      <ActivitySideNav />
    </div>
  );
}
