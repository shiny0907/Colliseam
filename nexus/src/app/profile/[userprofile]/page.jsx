import AboutUserCard from "@/app/profile/components/Aboutusercard"
import AchievementsCard from "@/app/profile/components/AchievementsCard"
import CoursesCard from "@/app/profile/components/Coursescard"
import LevelCard from "@/app/profile/components/Levelcard"; // Import the correct module for LevelCard component
import NotFound from "@/app/NotFound"
import ProfileDNE from "./ProfileDNE"
import CommunitiesIn from "@/app/profile/components/CommunitiesIn"
import { userExists } from '@/global/functionality/getdata'; // Import the function to fetch user by username
import { handleSpecificLoad } from "@/global/functionality/storing";
import { getProfileData } from "@/global/functionality/getdata";
import { createClient } from "@/utils/supabase/server";

export default async function ProfileDetails({ params }) {
  let profileExists = true;

  let userInfo = {
    fullname: '',
    username: '',
    aboutme: '',
    website: '',
    avatarUrl: '',
    // optimizedUrl: ''
  }

  

  const supabase = createClient();

  const { data: {user}, error } = await supabase.auth.getUser()

  // const getProfile = useCallback(async () => {
    try {
      // setLoading(true)

      const { data, error, status } = await supabase
        .from('profiles')
        .select(`full_name, username, website, avatar_url`)
        .eq('id', user?.id)
        .single()

      if (error && status !== 406) {
        throw error
      }

      if (data) {
        userInfo.fullname = data.full_name
        userInfo.username = data.username
        userInfo.aboutme = data.about_me
        userInfo.website = data.website
        userInfo.avatarUrl = data.avatar_url
        // userInfo.optimizedUrl = supabaseLoader({ src: "bucket/" + data.avatar_url, width: 100, quality: 75 })
        console.log('User data loaded successfully!')
        for (let key in userInfo) {
          console.log(`${key}: ${userInfo[key]}`)
        }

      }
    } catch (error) {
      console.log('Error loading user data! ' + error.message)
      // alert('Error loading user data!')
      // alert('Error: ' + error)
    }
  // }, [user, supabase])


  // Render profile details page
  return (
    <section className="flex flex-row space-x-10 h-full py-12 px-12 ">
            
            <div className="flex flex-col bg-neutral-content p-4 rounded-lg w-80 h-1/3">
                <div className="flex flex-col space-y-4 w-fit h-max ">
                    
                    <AboutUserCard userid={user?.id} username={params.userprofile} website={userInfo.website} bio="" url={userInfo.avatarUrl} />

                </div>
            </div>

            <div className={`grid grid-flow-row grid-cols-2 md:grid-cols-4 gap-4 p-2 w-full h-96 rounded-lg border-2 border-neutral-content`}>

                <CommunitiesIn user={params.userprofile} />

                <CoursesCard courses="HTML" latest="HTML" />

                <AchievementsCard latest="First user" />

                <LevelCard level={1} xp={1} xpNeeded={100} value={1} max={100} />
                
                
                
            </div>
        
    </section>
  );
}
