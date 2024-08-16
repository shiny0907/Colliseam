'use client'
import { createClient } from '@/utils/supabase/client'
import Link from 'next/link'
import Image from 'next/image'
import { useState, useEffect } from 'react'

export default function MemberActionsCard({user}){
    const supabase = createClient()
    const [username, setUsername] = useState(user)
    const [currentUser, setCurrentUser] = useState(null)

    const getUser = async () => {
        const { data: userProfile, error: profileError } = await supabase
            .from('profiles')
            .select('*')
            .eq('username', username)
            .single()
        if (profileError) {
            console.error(profileError)
            return
        } else {
            setCurrentUser(userProfile)
        }
        
    }

    useEffect( () => {
        getUser()
    })

    return ( 
        <div className="bg-white rounded-lg shadow-lg p-4">
            <div className="flex justify-between items-center">
                <div className="flex items-center">
                    <Image width={40} height={40} src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${currentUser.avatar_url}`}
                        alt={user.name} className="w-12 h-12 rounded-full"
                    />
                    <div className="ml-4">
                        <h4 className="text-lg font-semibold">{currentUser.username}</h4>
                        <p className="text-gray-500"></p>
                    </div>
                </div>
                <button className="bg-blue-500 text-white px-4 py-2 rounded-lg">Remove</button>
            </div>
        </div>
    )
}