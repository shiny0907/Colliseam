import {AlergiaWideBold} from '@/utils/fonts/font'
import {AlbulaRegular} from '@/utils/fonts/font'
import {AlbulaPro} from '@/utils/fonts/font'

export default function Feed() {
    return (
        <div className={` ${AlbulaPro.className} h-full w-full bg-red-400 overflow-x-hidden`}>
            <div className=" flex flex-col items-center justify-center h-full w-full">
                <div className="flex flex-col items-center justify-center">
                    Feed
                </div>
            </div>
        </div>
    )
}