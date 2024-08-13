import Link from 'next/link'
import Image from 'next/image'


export default function NotificationFollow({follower}) {
    let avatarurl = getAvatarUrl(follower)
    let username = getUsername(follower)

    return (
        <div className="grid grid-cols-3 gap-x-3 hover:bg-white/20">
            <div className="flex items-center space-x-2 col-span-2">
                <Image width={40} height={40} 
                    src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${avatarurl}`}
                    alt="avatar" className="w-8 h-8 rounded-full"
                />                
                <p className="text-sm font-semibold">
                    <Link href={`/profile/${{username}}`}>{username}</Link> followed you
                </p>
            </div>
            <div>
                <button className="bg-white text-black rounded-full px-5 py-3">Follow Back</button>
            </div>
        </div>
    )
}