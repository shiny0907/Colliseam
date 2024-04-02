import Image from "next/image"

export default function Sect2({title, description, image, alt, className, w, h, imgW, imgH}: {imgW: string, imgH: string , w: string, h: string, title: string, description: string, image: string, alt: string, className: string}){
    return(
        <div className={`${className} 
        ${w === '' ? 'w-3/3' : `w-` + w }
        ${h === '' ? 'h-7/8' : `h-` + h }
        
        text-wrap rounded-lg p-4 drop-shadow-sm border border-gray`} >
            <div className="flex justify-center pb-4">
                <Image src={image as string} width={imgW === '' ? 60 : parseInt(imgW)}  height={imgH === '' ? 60 : parseInt(imgH)} alt={alt} unoptimized/>
            </div>
            <h1 className="text-xl font-semibold">{title}</h1>
            <p className="text-lg text-neutral-400">
            {description}
            </p>
        </div>
    )
}