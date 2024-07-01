import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";

import { createClient } from "@/utils/supabase/server";

import { Inter } from "next/font/google";

import {NextUIProvider} from "@nextui-org/react";

const inter = Inter({ subsets: ["latin"] });

import "./globals.css";

export const metadata: Metadata = {
  title: "Nexus",
  description:
    "A home for developers, market for recruiters. Whether you're a beginner, or senior level developer, you can find your place here at Nexus.",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      {/* <head>
        <link rel="shortcut icon" href="/favicon.ico" type="image/x-icon" />
      </head> */}
      <body className={`${inter.className}`}>
        <main className={`bg-bodybg`}>
        <NextUIProvider>
          {children}
        </NextUIProvider>
          <Analytics />
          <SpeedInsights />
        </main>
      </body>
    </html>
  );
}
