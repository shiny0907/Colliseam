import Link from "next/link";
import { getServerSession } from "next-auth";
import { inter, roboto } from "@/app/ui/fonts"
// import NavLinks from "@/app/dashboard/ui/nav-links";
import LoggedIn from "@/app/ui/user-session/logged-in"
import axios from "axios";
import { handleSpecificLoad } from "@/global/functionality/storing";




export default async function Navbar() {
    const session = await getServerSession();
    

    const fetchImage = async () => {
        const profileId = 1; // Assuming you have a profile ID
        const userName = handleSpecificLoad('username');
    
        try {
          const response = await axios.get(`/api/getprflimg`, {
            responseType: 'BYTEA',
            username: userName
          });
    
          setImage(URL.createObjectURL(response.data));
        } catch (error) {
          console.error('Error fetching image:', error);
        }
      };

    return (
        <div className={`${inter.className} z-20 navbar bg-base-100 flex space-x-5 sticky top-0 drop-shadow-md`}>
            <div className="flex-0">
                <a className="btn bg-transparent hover:bg-transparent border-0 drop-shadow-none hover:border-0 text-xl font-bold" href="/">Nexus<span className="ml-6 text-4xl text-neutral-content font-extralight">/</span></a>
            </div>
            <div className="flex-1 space-x-5 text-neutral-500">
            <div className="dropdown">
                <div tabIndex={0} role="button" className="text-sm m-1">Learn</div>
                    <ul tabIndex={0} className="dropdown-content z-[1] menu p-2 shadow bg-base-100 rounded-box w-52">
                        <li><Link href="/learn/courses">Visit Courses</Link></li>
                        <li><Link href="/learn">Solo Learn</Link></li>
                    </ul>
                </div>
                <div className="">
                    <Link className="text-sm" href="/community">Communities</Link>
                </div>

                <div className="">
                    <Link className="text-sm" href="/jobs">Jobs</Link>
                </div>
                <div className="">
                    <Link className="text-sm" href="/mission">Our Mission</Link>
                </div>
            </div>

            {!session && <>
            <div className="ml-auto">
                <Link className="btn btn-ghost btn-md text-lg" href="/accounts/signup">Sign Up</Link>
            </div>
            <div className="flex-none ml-2 ">
                <Link className="btn btn-success btn-md text-lg" href="/accounts/login">Sign In</Link>
            </div></>
            }
            
            {!!session && <>
                <LoggedIn/>
            </>
            }
        </div>
    )
}
