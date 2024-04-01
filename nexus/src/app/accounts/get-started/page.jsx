import { oxanium } from "@/app/ui/fonts";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import DySurv from "./components/DynamicSurvey";
import FadeInWhenVisible from "@/app/ui/animations/FadeIn";
import SurvMain from "@/app/accounts/get-started/form";

export default async function GetStarted() {
    const session = await getServerSession();
    if (!session) {
        redirect("/accounts/login");
    }

    return (
        <SurvMain />
    );
}
