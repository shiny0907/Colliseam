'use client'
import { inter } from "@/app/ui/fonts";
import Image from "next/image"
import Community from "../../../../public/assets-image/icons8-user-groups.gif"
import FadeInWhenVisible from "@/app/ui/animations/FadeIn"
import Sect2Card from "@/app/ui/components/Sect2card"
import styles from "@/app/ui/styles.module.css"
// import ParallaxText from "@/app/ui/animations/ParallaxText"


export default function SecondarySection() {
    
  // const scrollRef = useRef(null)




    return (<>
        
        <section className={`${inter.className} flex flex-col h-96 w-full`}>
          <div className="flex flex-col">
              <FadeInWhenVisible>
                <div className="flex justify-center pb-8 text-center text-4xl">
                      <h1 className="font-bold text-transparent bg-clip-text bg-gradient-to-b from-gray-600 to-black">What is Nexus?</h1>
                </div>
              </FadeInWhenVisible>

            </div>

            <div className="grid grid-rows-3 md:grid-cols-3 justify-items gap-4 px-8">
              
              
              <FadeInWhenVisible>
                <Sect2Card title="Courses" 
                description="Homemade courses, catered to your needs. Providing endless opportunities for growth and 'aha' moments." 
                image={Community} 
                alt="gif" w="2/3" h="6/8"
                />
              </FadeInWhenVisible>

              <FadeInWhenVisible>
                <Sect2Card title="Communities" 
                  description="Various amount of groups for you to join. Want to create one yourself? Go ahead! The possibilities are endless."
                  image={Community}
                  alt="gif" w="2/3" h="6/8"
                  />
              </FadeInWhenVisible>

              <FadeInWhenVisible>
                <Sect2Card 
                title="Finding Gigs and Jobs" 
                description="The market has never been so demanding for your work! Leave the job finding process to us."
                image={Community}
                alt="gif" w="2/3" h="6/8"
                />
              </FadeInWhenVisible>
              
            </div>
        </section>
        
    </>);

}

// As a developer taking on the work of a client, there are moments where you need to explain something, or show the process in how 
//                   you got to the final product, or simply a timeline. This can be very tedious, as sometimes your language may be too complicated for
//                   the client to understand.