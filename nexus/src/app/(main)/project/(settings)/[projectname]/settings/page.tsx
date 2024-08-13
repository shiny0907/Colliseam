import { createClient } from '@/utils/supabase/server'

export default function ProjectSettings({ params }: { params: any }) {
    

    return(
        <div className="">
            <div className="flex flex-col w-full h-full bg-red-500">
                <div className="w-full flex justify-center items-center bg-gray-200 text-white">
                    <h1 className="text-2xl font-bold">Settings</h1>
                </div>
            </div>
        </div>
    )
}