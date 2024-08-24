import { createClient } from '@/utils/supabase/server';


export default async function Messages({ params }) {
    const supabase = createClient();

    return (
        <div className="h-full">
            <div className="grid grid-rows-9">
                <div className=" row-start-1 row-end-1 row-span-1 text-white py-[0.87rem] px-5 border-b border-blackLighter space-y-2">
                    <h1 className='text-base font-bold'>{params.username}</h1>
                    <p className='text-sm font-semibold text-gray2'>Full-stack Developer</p>
                </div>
                <div className=' row-start-2 row-end-7 row-span-5'>
                    {/* chat section */}
                </div>
                <div className=' row-start-8 row-end-8 row-span-1'>
                    {/* message section */}
                </div>
            </div>
        </div>
    );
}