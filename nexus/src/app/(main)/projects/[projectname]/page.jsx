import { createClient } from '@/utils/supabase/server'


export default async function ProjectPage({ params }) {
    const supabase = createClient();


    return (
    <div className={`text-white`}>
        <h1>{params.projectname}</h1>
    </div>
    )
}