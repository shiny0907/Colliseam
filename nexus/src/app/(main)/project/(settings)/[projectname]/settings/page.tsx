import { createClient } from '@/utils/supabase/server'

export default function ProjectSettings({ params }: { params: any }) {
    

    return(
        <div className="h-full w-full ">
            <div className="flex flex-col w-full h-full">
                <div className="flex justify-center items-center h-16 w-full bg-gray-200 text-white">
                    <h1 className="text-2xl font-bold">Settings</h1>
                </div>
                <div>
                    
                </div>
            </div>
        </div>
    )
}