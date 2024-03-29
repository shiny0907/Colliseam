
import DySurv from "../components/DynamicSurvey"
import FadeInWhenVisible from "@/app/ui/animations/FadeIn";

export default function MainSurvey() {
    
    let dysurvey = [
        {
            intro: `Welcome []!`,
            question: `How are you?`,
            options: [`Good`, `Bad`, `Eh`]
        }
    ]
    return(
        <section className={`h-dvh font-bold flex justify-center items-center bg-red`}>
            <FadeInWhenVisible delay={0.5}>
                <DySurv title={dysurvey[0].intro} context={dysurvey[0].question}/>
            </FadeInWhenVisible>
        </section>
    )
}