
// "use client";
// import { Metadata } from "next";
import MainSection from "@/app/ui/landing-sections/section1";
import SecondarySection from "@/app/ui/landing-sections/section2";
import TertiarySection from "@/app/ui/landing-sections/section3";
import Footer from '@/app/ui/components/Footer';
import { Analytics } from "@vercel/analytics/react"
import "animate.css/animate.min.css";
 
// export const metadata: Metadata = {
//   title: 'Nexus | Home',
// };
// Icons: https://icons8.com/icons
// Helpful: https://angrytools.com/gradient/
// https://webdevresources.info/

export default function Home() {

 
  return (<>
    <Analytics/>
    <div className="flex flex-col bg-slategray h-full">
        <MainSection/>
        <SecondarySection/>
        {/* <div className="flex flex-col items-center"> */}
          <TertiarySection/>
        {/* </div> */}
        <Footer/>
    </div>
    </>);
}
