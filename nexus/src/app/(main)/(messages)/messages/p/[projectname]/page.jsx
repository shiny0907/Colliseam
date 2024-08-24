import { createClient } from '@/utils/supabase/server';


export default async function ProjectMessages({ params }) {
    const supabase = createClient();

    return (
        <div className="h-full grid grid-cols-4 ">
            <div className="p-5">
                <div className="col-span-1 flex flex-col">
                    
                </div>
                <div className="col-span-3 text-white">
                    {params.projectname}        
                </div>
            </div>
        </div>
    );
}