import { Metadata } from "next";
import MembersList from '@/app/(main)/(messages)/messages/components/internalMembersList';

export const metadata: Metadata = {
  title: "Nexus | Project",
  description:
    "A home for developers, market for recruiters. Whether you're a beginner, or senior level developer, you can find your place here at Nexus.",
};

export default async function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex w-full h-full">
      <div className="flex-grow">{children}</div>
        <MembersList />
    </div>
  );
}
