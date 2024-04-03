import ChngPRFL from "@/app/accounts/settings/components/ChngPRFL"
import ImageUploader from "@/app/accounts/settings/components/ImageUploader"

export default function ProfileSettings() {


    return (
        <div className="min-h-screen h-lvh pl-12">
            <h1 className='font-bold text-3xl'>Profile Settings</h1>
            <div className='flex flex-col space-y-10'>
                    {/* <ChngPRFL/> */}
                    <div className="flex flex-col space-y-2">
                        <p className="text-lg">Change Profile Picture</p>
                        <ImageUploader/>
                    </div>

                    <div>
                        <p className="text-lg">Update your About Me</p>

                        <textarea
                            // value={profileData.aboutme}
                            name="aboutme"
                            // onChange={handleFormData}
                            
                            className="resize-none h-20 w-40 border border-gray-300 rounded p-2 text-sm shadow appearance-none py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                            />
                    </div>
            </div>
            
        </div>
    )
}