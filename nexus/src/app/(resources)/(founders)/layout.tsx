import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Nexus | Founders Resources",
    description:
        "Resources for young startup founders, small business owners, and entrepreneurs. Whether you're a beginner, or senior level developer, you can find your place here at Nexus.",
};

export default async function Layout({ children }: { children: React.ReactNode }) {
    return <div className="">{children}</div>;
}
