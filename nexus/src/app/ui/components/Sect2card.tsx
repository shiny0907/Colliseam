import Image from "next/image"

export default function Sect2({title, description, image, alt, className, w, h}: {w: String, h: String, title: String, description: String, image: string, alt: string, className: String}){
    return(
        <div className={`${className} 
        ${w.toString() == null ? 'w-3/3' : w}
        ${h.toString() == null ? 'h-7/8' : h}
        
        text-wrap rounded-lg p-4 drop-shadow-sm border border-gray`} >
            <div className="flex justify-center pb-4">
                <Image src={image as string} width={'60'} height={'60'} alt={alt} unoptimized/>
            </div>
            <h1 className="text-xl font-semibold">{title}</h1>
            <p className="text-lg text-neutral-400">
            {description}
            </p>
        </div>
    )
}