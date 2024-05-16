import Trending from '@/app/home/components/trending'
import Jobs from '@/app/home/components/jobs'
import Search from '@/app/home/components/search'


export default function RightPanel() {

    return (
        <div className="h-full w-max flex flex-col">
            {/* Insert trending things, jobs */}
            <div className="flex flex-col space-y-4 ">
                <Search/>
                <Trending/>
                <Jobs/>
            </div>
            
        
        </div>
    )
}