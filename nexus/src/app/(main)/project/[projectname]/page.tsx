// import { createClient } from '@/utils/supabase/server'

import Panel1 from '@/app/(main)/project/components/Panel1'
import Panel2 from '@/app/(main)/project/components/Panel2'


export default async function ProjectPage({ params }: {params: any}) {


    return (
        <>
            {params !== undefined && 
                <div className={`w-full flex items-center justify-center`}>
                    <Panel1 prjName={params.projectname} />
                    <Panel2 prjName={params.projectname}/>
                </div>
            }

            {params === 'undefined' &&

                <div>
                    <h1>The Project you were looking for was not found.</h1>
                </div>
            
            }
        </>
    )
}