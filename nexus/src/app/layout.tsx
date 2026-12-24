import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";

import { Inter } from "next/font/google";

import HeroUIClientProvider from "@/components/providers/HeroUIClientProvider";

import { Toaster } from "@/components/ui/sonner";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

import "./globals.css";

import RateLimitPopup from "./components/universal/RateLimitPopup";

export const metadata: Metadata = {
  title: "Colliseam",
  description:
    "Colliseam - A place where developers and designers unite. Create projects, collaborate with others, and find inspiration for your next big idea. Use groundbreaking tools to bring your ideas to life. Seamless collaboration made simple. Don't miss out! Join the future of collaboration now.",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      {/* browser extensions such as Grammarly add attributes to body; that is not an app error */}
      <body className={`${inter.className} ${inter.variable}`} suppressHydrationWarning>
        <main className={`no-scrollbar bg-bodybg`}>
          <HeroUIClientProvider>{children}</HeroUIClientProvider>
          <Toaster
            position="top-center"
            theme="dark"
            toastOptions={{
              classNames: {
                toast: "!rounded-2xl !border !border-blackLighter !bg-[#1C1C1C] !text-white !shadow-2xl !font-medium",
                description: "!text-white/60",
                actionButton: "!rounded-full !bg-primary !font-bold",
                cancelButton: "!rounded-full !bg-blackLight",
                error: "!text-[#FF8080]",
                success: "[&_[data-icon]]:!text-[#4ADE80]",
              },
            }}
          />
          <Analytics />
          <SpeedInsights />
        </main>
        {/* <RateLimitPopup /> */}
      </body>
    </html>
  );
}
