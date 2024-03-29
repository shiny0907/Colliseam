import { oxanium } from "@/app/ui/fonts";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import DySurv from "./components/DynamicSurvey";
import FadeInWhenVisible from "@/app/ui/animations/FadeIn";
import SurvMain from "@/app/accounts/get-started/components/SurvMain";

export default async function GetStarted() {
    const session = await getServerSession();
    if (!session) {
        redirect("/accounts/login");
    }

    let dysurvey = [
        {
            intro: `Welcome []!`,
            question: `How are you?`,
            options: [`Good`, `Bad`, `Eh`]
        }
    ];

    return (
        <section className={`h-[35vmax] w-auto items-center font-bold flex justify-center overflow-hidden`}>
            <FadeInWhenVisible delay={0}>
                
                    <DySurv title={dysurvey[0].intro} context={dysurvey[0].question} className={``} />
                
            </FadeInWhenVisible>
        </section>
    );
}
