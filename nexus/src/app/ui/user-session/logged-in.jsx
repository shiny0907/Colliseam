import Link from "next/link";
import { handleSpecificLoad } from "@/global/functionality/storing";
import Image from "next/image";
import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";

export default async function LoggedIn() {
    const supabase = createClient();
    const { data, error } = await supabase.auth.getUser();
    
    const logout = async () => {
        "use server"
        const supabase = await createClient();
        await supabase.auth.signOut();
        redirect("/")
    }
    
    

    return (
        <div className="flex-none">
            <div className="dropdown dropdown-end">
                <div tabIndex={0} role="button" className="btn btn-ghost btn-circle avatar">
                    <div className="w-12 rounded-full">
                        <Image
                            src={"https://daisyui.com/images/stock/photo-1534528741775-53994a69daeb.jpg"}
                            alt="Profile"
                            width={100} // Adjust width as needed
                            height={100} // Adjust height as needed
                        />
                    </div>
                </div>
                <ul tabIndex={0} className="menu menu-sm dropdown-content mt-3 z-[1] p-2 shadow bg-base-100 rounded-box w-52">
                    <li><Link href="/home">Home</Link></li>
                    <li>
                        <Link href={`/profile/${handleSpecificLoad("username")}`} className="justify-between">
                            Profile
                            <span className="badge">New</span>
                        </Link>
                    </li>
                    <li><Link href="settings">Overview</Link></li>
                    <li><Link href="settings">Your Courses</Link></li>
                    <li><Link href="settings">Notifications</Link></li>
                    <li><Link href="/accounts/settings">Settings</Link></li>
                    {/* <form action="/auth/logout" method="post"> */}
                    <form action="/auth/signout" method="post">
                        <li><button >Sign Out</button></li>
                    </form>
                    {/* <li><button href="">Logout</button></li> */}
                </ul>
            </div>
        </div>
    );
}
