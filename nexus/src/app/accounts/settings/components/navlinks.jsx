import Link from "next/link";

export default function Navlinks() {
  const links = [
    {
      name: "Main Settings",
      href: "/accounts/settings",
    },
    {
      name: "Profile Settings",
      href: "/accounts/settings/profile",
    },
    {
      name: "Account Settings",
      href: "/accounts/settings/account",
    },
    {
      name: "Billing Settings",
      href: "/accounts/settings/billing",
    },
    {
      name: "Course Settings",
      href: "/accounts/settings/course",
    },
    {
      name: "Privacy Settings",
      href: "/accounts/settings/privacy",
    },
    {
      name: "Notifications",
      href: "/accounts/settings/notifications",
    },
    {
      name: "Setup Profile",
      href: "/accounts/get-started",
    },
  ];

  return (
    <div className="mb-4 mt-12 flex flex-wrap justify-center md:mb-0 md:mt-0 md:w-full md:flex-col md:space-x-0 md:space-y-4">
      {links.map((link) => (
        <Link
          key={link.name}
          target={link.name === "Setup Profile" ? "_blank" : ""}
          href={link.href}
          className={`bg-gray-50 rounded-md p-3 text-center text-sm font-medium hover:bg-sky-100 hover:text-blue-600 md:p-2 md:px-3 ${link.name === "Billing Settings" ? "mr-0" : ""} `}
        >
          {/* <ul className="inline-block">
                        <li>{link.name}</li>
                    </ul> */}
          <p>{link.name}</p>
        </Link>
      ))}
      <div>
        <form action="/auth/signout" method="post">
          <button
            className="button bg-gray-50 block w-full rounded-md p-3 text-center text-sm font-medium hover:bg-sky-100 hover:text-blue-600 md:p-2 md:px-3"
            type="submit"
          >
            Sign out
          </button>
        </form>
      </div>
    </div>
  );
}
