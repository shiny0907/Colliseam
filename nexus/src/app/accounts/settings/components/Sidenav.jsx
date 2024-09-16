"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Sidenav() {
  const pathname = usePathname();

  const links = {
    "User Settings": [
      {
        name: "My Account",
        href: "/accounts/settings/myaccount",
        disabled: false,
      },
      {
        name: "Profile",
        href: "/accounts/settings/profile",
        disabled: false,
      },
    ],
    "App Settings": [
      {
        name: "Appearance",
        href: "/accounts/settings/appearance",
        disabled: true,
      },
      {
        name: "Accessibility",
        href: "/accounts/settings/accessibility",
        disabled: true,
      },
      {
        name: "Language",
        href: "/accounts/settings/language",
        disabled: true,
      },
    ],
    "Privacy & Activity": [
      {
        name: "Data",
        href: "/accounts/settings/data",
        disabled: true,
      },
      {
        name: "Activity Privacy",
        href: "/accounts/settings/activityprivacy",
        disabled: true,
      },
    ],
  };

  return (
    <aside className="w-80 border-r border-blackLight">
      <nav className="border-b border-blackLight p-5">
        <button className="flex items-center gap-2 pl-3 text-lg font-bold">
          <svg width="16" height="16" viewBox="0 0 20 18" fill="none" xmlns="http://www.w3.org/2000/svg" className="stroke-white">
            <path d="M8.66667 16L2 9M2 9L8.66667 2M2 9H18" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Back
        </button>
      </nav>

      <div className="p-5">
        {Object.keys(links).map((category) => (
          <div key={category} className="mb-7">
            <h3 className="mb-2 px-3 text-sm font-semibold text-white/75">{category}</h3>

            <div className="flex flex-col gap-2">
              {links[category].map((link) => {
                const isActive = pathname === link.href;

                return link.disabled ? (
                  <div
                    key={link.name}
                    className={`block w-full cursor-not-allowed rounded-xl p-3 text-base font-bold duration-200 ${isActive ? "bg-blackLight" : "hover:bg-[#151515]"}`}
                  >
                    {link.name} {/* Disabled look */}
                  </div>
                ) : (
                  <Link
                    key={link.name}
                    disabled={link.disabled}
                    href={link.href}
                    className={`block w-full rounded-xl p-3 text-base font-bold duration-200 ${link.disabled ? "cursor-not-allowed" : ""} ${isActive ? "bg-blackLight" : "hover:bg-[#151515]"}`}
                  >
                    {link.name}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}

        <form action="/auth/signout" method="post" className="text-danger">
          <button className="flex w-full items-center gap-2 rounded-xl p-3 font-bold hover:bg-[#D64141]/5" type="submit">
            <svg width="24" height="24" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M12.4706 21.6V24.4C12.4706 25.1427 12.7681 25.8548 13.2976 26.3799C13.8271 26.9051 14.5453 27.2 15.2941 27.2L25.1765 27.2001C25.9253 27.2001 26.6435 26.9051 27.173 26.3799C27.7025 25.8548 28 25.1427 28 24.4001L28 7.60005C28 6.85744 27.7025 6.14525 27.173 5.62015C26.6435 5.09505 25.9253 4.80005 25.1765 4.80005L15.2941 4.80005C14.5453 4.80005 13.8271 5.09505 13.2976 5.62015C12.7681 6.14525 12.4706 6.85744 12.4706 7.60005V10.4M20.9412 16L4 16M4 16L8.23529 20.2M4 16L8.23529 11.8"
                stroke="#D64141"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Log Out
          </button>
        </form>
      </div>
    </aside>
  );
}
