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
                    </div>
            </div>
            
        </div>
    )
}