import { createClient } from '@/utils/supabase/client'

const supabase = createClient()
export default function ProfileDropdown(visibility) {

    

    return(
        <>
            {visibility && (
                <>
                    <div className=''>
                        
                    </div>
                
                </>
            )}
        </>
    )
}