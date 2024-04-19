import Link from "next/link";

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
                
                text-center text-sm font-medium 
                rounded-md bg-gray-50 p-3 hover:bg-sky-100 hover:text-blue-600 
                md:p-2 md:px-3

                ${link.name === "Billing Settings" ? "mr-0" : ""}

                `}>
                    {/* <ul className="inline-block">
                        <li>{link.name}</li>
                    </ul> */}
                    <p>{link.name}</p>
                </Link>
            ))}
            <div>
                <form action="/auth/signout" method="post">
                    <button className="button block w-full
                    text-center text-sm font-medium 
                    rounded-md bg-gray-50 p-3 hover:bg-sky-100 hover:text-blue-600 
                    md:p-2 md:px-3
                    " type="submit">
                        Sign out
                    </button>
                </form>
            </div>
        </div>
    );
}
