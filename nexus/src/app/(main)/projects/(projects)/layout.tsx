"use server";
import React from "react";

import ProjectRightPanel from '@/app/(main)/projects/components/ProjectRightPanel'
export default async function Layout({ children }: { children: React.ReactNode }) {
  
  return (
        <>
        {children}
        
          <ProjectRightPanel />
        
        </>
  );
}
