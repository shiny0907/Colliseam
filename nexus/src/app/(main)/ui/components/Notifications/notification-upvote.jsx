
import {getAvatarUrl} from '@/app/utils/importantfunctions2.ts'
import {getUsername} from '@/app/utils/importantfunctions2.ts'
import {getPostByID} from '@/app/utils/importantfunctions2.ts'
import Image from 'next/image'
import Link from 'next/link'

export default function NotificationUpvote({post_id, creator_id}) {
    let avatarurl = getAvatarUrl(creator_id)
    let username = getUsername(creator_id)
    let post = getPostByID(post_id)
    let postName = (post.title).substring(0,1).toUpperCase() + (post.title).substring(1);
    return (
        <div className="flex flex-col hover:bg-white/20">
            <div className="flex items-center space-x-2">
                <Image width={40} height={40} 
                    src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${avatarurl}`}
                    alt="avatar" className="w-8 h-8 rounded-full"
                />
                <p className="text-sm font-semibold">
                    <span className='font-bold'>{username}</span> upvoted your post <span className='font-bold'>{postName}</span>
                </p>
                <p className='text-sm'>
                    {/* Minutes ago */}
                </p>
            </div>
        </div>
    )
}