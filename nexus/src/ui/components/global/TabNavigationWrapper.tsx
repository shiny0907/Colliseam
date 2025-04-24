"use client";

import { usePathname } from "next/navigation";
import TabNavigation from "@/ui/components/global/TabNavigation";

interface TabNavigationWrapperProps {
  defaultTabs?: {
    label: string;
    href: string;
  }[];
}

export default function TabNavigationWrapper({ defaultTabs = [] }: TabNavigationWrapperProps) {
  const pathname = usePathname();
  const isProfilePage = pathname?.startsWith("/profile/");

  // Don't render TabNavigation on profile pages
  if (isProfilePage) {
    return null;
  }

  // Always pass at least the Home tab to ensure there's content
  const tabsToRender = defaultTabs.length > 0 ? defaultTabs : [{ label: "Home", href: "/home" }];

  return <TabNavigation className="sticky top-0" tabs={tabsToRender} />;
}
