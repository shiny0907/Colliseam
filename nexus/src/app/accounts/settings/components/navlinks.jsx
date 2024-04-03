import Link from "next/link"



export default function Navlinks() {
    const links = [
        {
            name: "Main Settings",
            href:"/accounts/settings", 
        },
        {
            name: "Profile Settings",
            href: "/accounts/settings/profile"
        },
        {
            name: "Account Settings",
            href: "/accounts/settings/account"
        },
        {
            name: "Billing Settings",
            href: "/accounts/settings/billing"
        },
        {
            name: "Notifications",
            href: "/accounts/settings/notifications"
        },
        {
            name: "Course Settings",
            href: "/accounts/settings/course"
        },
        {
            name: "Privacy Settings",
            href: "/accounts/settings/privacy"
        },
        {
            name: "Setup Profile",
            href: "/accounts/get-started"
        }
    ];

    return(
        <div className="flex flex-col space-y-4">
            {links.map( (link) => (
                <Link key={link.name} target={link.name === "Setup Profile" ? "_blank" : ""} href={link.href} className="text-lg font-medium">
                    <p>{link.name}</p>
                </Link>
            ))}
        </div>
    )
}