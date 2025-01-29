import type { Metadata } from "next";
import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"] });

import "../globals.css";

export const metadata: Metadata = {
  title: "Colliseam",
  description: "Colliseam Legal Documents",
};

// export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
//   return <div className="bg-white">{children}</div>;
// }

export default function LegalLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="mx-auto max-w-4xl bg-white px-6 py-8">
      <div className="prose prose-lg dark:prose-invert">{children}</div>
    </div>
  );
}
