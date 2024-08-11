'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'


export default function SettingsNav() {
    let pathname = usePathname()
    let path = pathname.split('/')
    pathname = path[2]
    console.log(pathname)
    
    let links = [
        {name: 'General', path: `/project/${pathname}/settings`},
        {name: 'Questionaire', path: `/project/${pathname}/settings/questionaire`},
    ]

    return(
        <div className="w-48 h-72 bg-blackLighter p-4 rounded-xl">
            <div className='flex flex-col space-y-4 text-white'>
                {links.map((link, index) => (
                    <Link key={index} href={link.path} className='text-sm text-gray-600 hover:text-gray-900'>
                        {link.name}
                    </Link>
                ))}
            </div>

        </div>
    )
}