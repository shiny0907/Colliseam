import { Metadata } from "next";
import SideNav from "@/app/accounts/settings/components/Sidenav";
// import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
// import { cookies } from 'next/headers'



export const metadata: Metadata = {
    title: "Nexus | Settings",
    description: "A home for developers, market for recruiters. Whether you're a beginner, or senior level developer, you can find your place here at Nexus.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  
  return (
      <div className="">
        {children}
      </div>
  );
}