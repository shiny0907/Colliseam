import { redirect } from "next/navigation";
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'



export default async function Settings(){
    // const cookieStore = cookies();
    // const supabase = createRouteHandlerClient({
    //     cookies: () => cookieStore
    // });
    // const { data: { session }, error } = await supabase.auth.getSession();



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
        }
    ];

    // if(!session) {
    //     return (
    //         <div className="flex justify-center items-center min-h-screen">
    //         <div className="flex flex-col space-y-2 justify-center">
    //             <h1 className="text-4xl font-bold ">You're already <span className="underline">logged in</span>.</h1>
    //             <div className="flex flex-row justify-center space-x-4">
    //             <button className=" p-2 text-xl font-semibold text-white bg-gray-400 border-2 rounded-xl transition duration-100 hover:scale-95">Go Home</button>
    //             <button className=" p-2 text-xl font-semibold text-white bg-neutral-400 border-2 rounded-xl transition duration-100 hover:scale-95">Visit Courses</button>
    //             </div>
    //             <button className=" p-2 text-xl font-semibold text-white bg-red-500 rounded-xl transition duration-100 hover:scale-105">
    //                 Sign In
    //             </button>
    //         </div>
    //         </div>
    //     )
    // }
    
    return(
        <div className={`h-full`}>
                <div className=''>
                    <h1 className='font-bold text-3xl'>Settings</h1>
                    {links.map( (link) =>(
                        <ul key={link.name} className='inline-block text-sm text-neutral-600'>
                            {link.name==="Main Settings" &&
                            <li className='font-bold mr-4'>{link.name} &rsaquo;</li> }
                            {
                            link.name !== "Main Settings" &&
                            <li className='mr-4'>{link.name} &rsaquo;</li> }
                        </ul>
                    ))}
                </div>

            
            
        </div>
    )
}