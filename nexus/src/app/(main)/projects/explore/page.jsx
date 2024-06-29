import { createClient } from '@/utils/supabase/server'
import { checkUserLoggedIn } from '@/utils/importantfunctions'

import ProjectsGrid from '@/app/(main)/projects/components/ProjectsGrid'

export default function ProjectsExplore() {
    const supabase = createClient();

    let loggedIn = false;

    try{

    } catch (error){
        console.error(error)
    }

    return (
        <div className={`h-full `}>
            <ProjectsGrid />
        </div>
    )
}