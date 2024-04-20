// 'use client'
import Link from "next/link";
import { handleSpecificLoad } from "@/global/functionality/storing";
import Image from "next/image";
import { createClient } from "@/utils/supabase/server";
import { useCallback} from "react";
import AvatarPic from "@/app/accounts/settings/components/AvatarPic"

export default async function LoggedIn() {
    // const [avatarUrl, setAvatarUrl] = useState(null);
    // const [username, setUsername] = useState(null);
    // const [userId, setUserId] = useState(null);

    let userInfo = {
        avatarUrl: '',
        username: '',
        userId: ''
    }

    const supabase = createClient();
    const { data: {user}, error } = await supabase.auth.getUser()    
    // console.log("User id is: " + data?.user?.id)

    // const getProfile = useCallback(async () => {
        try{
            const { data, error, status } = await supabase
                .from('profiles')
                .select(`username, avatar_url`)
                .eq('id', user?.id)
                .single()
            console.log("User ID is: " + user?.id)
            if(error && status !== 406){
                throw error
            }

            if(data){
                console.log("User id is: " + user?.id)
                userInfo.avatarUrl = data.avatar_url
                userInfo.username = data.username
                userInfo.userId = user?.id
                
                // setUserId(user?.id)
                // setUsername(data.username)
                // setAvatarUrl(data.avatar_url)
            }
        } catch (error) {
            // alert('Error loading user data!')
            // alert('Error: ' + error)
            console.log('Error loading user data! ' + error.message)
        }
    // })

    // useEffect( () => {
        // getProfile()

    // }, [getProfile])

    
    

    return (
        <div className="flex-none">
            <div className="dropdown dropdown-end">
                <div tabIndex={0} role="button" className="btn btn-ghost btn-circle avatar">
                    <div className="w-12 rounded-full">
                        {/* <Image
                            src={"https://daisyui.com/images/stock/photo-1534528741775-53994a69daeb.jpg"}
                            alt="Profile"
                            width={100} // Adjust width as needed
                            height={100} // Adjust height as needed
                        /> */}
                        <AvatarPic
                            uid={user?.id ?? null}
                            url={"/"+ userInfo.avatarUrl ?? "https://daisyui.com/images/stock/photo-1534528741775-53994a69daeb.jpg"}
                            size={49}                            
                        />
                    </div>
                </div>
                <ul tabIndex={0} className="menu menu-sm dropdown-content mt-3 z-[1] p-2 shadow bg-base-100 rounded-box w-52">
                    <li><Link href="/home">Home</Link></li>
                    <li>
                        <Link href={userInfo.username !== null ? `/profile/${userInfo.username}` : `/nouser`} className="justify-between">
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
