
import Image from 'next/image'
import Link from 'next/link'
import image404 from '../../public/errors-images/404.webp'
import { AlbulaPro } from '@/utils/fonts/font';


export default function Error() {
    return(
        <div className={`${AlbulaPro.className} h-screen w-full flex flex-col items-center justify-center`}>
            <Image
                src={image404}
                width={350}
                height={'auto'}
            />
            <div className='text-center w-1/3 flex flex-col justify-center items-center'>
                <h1 className="text-4xl font-bold">Page not found</h1>
                <div className='w-3/5'>
                    <p className="text-sm text-gray-500">The page you were looking for was not found.</p>
                </div>
                <Link href="/" className='bg-[#0050FF] px-4 py-2 rounded-full mt-4 text-sm text-sky-200 transition-all duration-100 ease-in-out hover:bg-blue-700 hover:scale-105'>Go Home</Link>
            </div>
                
        </div>
    )
}