import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import DNavbar from "@/app/ui/navbar/daisy-navbar";
import Head from "next/head";
import styles from "@/app/ui/styles.module.css";
import SmoothScroll from "@/app/ui/webanimate/SmoothScroll";

import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Nexus",
  description:
    "A home for developers, market for recruiters. Whether you're a beginner, or senior level developer, you can find your place here at Nexus.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} `}>
        <main className={`${styles.scroll} min-h-screen overflow-x-hidden`}>
          <DNavbar />
          <SmoothScroll>{children}</SmoothScroll>
          <Analytics />
        </main>
      </body>
    </html>
  );
}
