"use client";
import { Bell, CircleUserRound, KeyRound, ShieldCheck } from "lucide-react";
import { SettingsShell } from "@/ui/ds/Settings";

const GROUPS = [
  {
    links: [
      { href: "/settings/profile", label: "Profile", icon: CircleUserRound },
      { href: "/settings/account", label: "Account", icon: KeyRound },
      { href: "/settings/notifications", label: "Notifications", icon: Bell },
      { href: "/settings/privacy", label: "Privacy", icon: ShieldCheck },
    ],
  },
];

export default function Shell({ children }: { children: React.ReactNode }) {
  return (
    <SettingsShell back={{ href: "/home", label: "Home" }} title="Settings" groups={GROUPS}>
      {children}
    </SettingsShell>
  );
}
