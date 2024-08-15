"use server";
import React from "react";

import ProjectRightPanel from '@/app/(main)/projects/components/ProjectRightPanel'
export default async function Layout({ children }: { children: React.ReactNode }) {
  
  return (
      <div className="flex w-full h-full">
        <div className="flex-grow">{children}</div>
        <ProjectRightPanel />
      </div>
  );
}