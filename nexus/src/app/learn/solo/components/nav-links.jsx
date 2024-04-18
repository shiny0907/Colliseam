import Link from "next/link";

export default function Navlinks() {
    const links = [
        {
            name: "Docs",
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
            name: "Course Settings",
            href: "/accounts/settings/course"
        },
        {
            name: "Privacy Settings",
            href: "/accounts/settings/privacy"
        },
        {
            name: "Notifications",
            href: "/accounts/settings/notifications"
        },
        {
            name: "Setup Profile",
            href: "/accounts/get-started"
        },
    ];

    return(
        <div className="flex flex-wrap md:w-full justify-center mt-12 mb-4 md:flex-col md:space-x-0 md:space-y-4 md:mt-0 md:mb-0  ">
            {links.map( (link) => (
                <Link key={link.name} target={link.name === "Setup Profile" ? "_blank" : ""} 
                href={link.href} className={`
                
                font-medium 
                rounded-md
                md:p-2 md:px-3
                text-sm

                ${link.name === "Billing Settings" ? "mr-0 " : ""} 
                

                `}>
                    {/* <ul className="inline-block">
                        <li>{link.name}</li>
                    </ul> */}
                    <p>{link.name}</p>
                </Link>
            ))}
        </div>
    );
}
