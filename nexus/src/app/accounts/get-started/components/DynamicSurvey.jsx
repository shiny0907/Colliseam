import { oxanium } from "@/app/ui/fonts"


export default function DynamicSurvey({title, context, className }) {

    return(
        // <div className=" bg-green-400">
            <div className={`${className} bg-neutral-100 p-4 py-8 rounded-md`}>
                <h1 className="text-4xl">{title}</h1>
                <p className="text-center">{context}</p>
            </div>
        // </div>
    )
}