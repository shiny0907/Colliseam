import React from "react";
import LogoImg from "../../../../../public/images/LogoImg.png";
import FacebookIcon from "../../../../../public/images/FacebookIcon.png";
import TwitterIcon from "../../../../../public/images/TwitterIcon.png";
import LinkedInIcon from "../../../../../public/images/LinkedInIcon.png";

function Footer() 
{
    return(
        <>
        
        {/* Footer */}
        <section>
            <div className='flex flex-col py-5 px-14 min-h-fit w-full bg-neutral-950'>
              <div className='h-4/5 flex flex-row w-full content-between pb-5'>

              <div className='flex flex-col gap-5 py-5'>
                <Image src={LogoImg} width={"12rem"} height={"3rem"} />
                <p className='text-white/40 w-3/5 text-lg font-semibold'>
                Nexus is a platform that connects designers and developers to collaborate on innovative projects and grow together.
                </p>
                <buton className="rounded-full font-semibold bg-white text-black text-base px-5 py-2 h-fit w-fit"> Contact Us </buton>
              </div>
              <div className='flex flex-row min-h-full w-4/5 py-5 justify-end'>
                <div className='h-full w-2/6 flex flex-col gap-4'>
                
                  <h3 className='text-white text-lg font-semibold'>Resources</h3>
                  <h4 className='text-white/40 text-base font-normal w-fit hover:text-white transition-all ease-in-out'> Events </h4>
                  <h4 className='text-white/40 text-base font-normal w-fit hover:text-white transition-all ease-in-out'> Events </h4>
                  <h4 className='text-white/40 text-base font-normal w-fit hover:text-white transition-all ease-in-out'> Events </h4>
                  <h4 className='text-white/40 text-base font-normal w-fit hover:text-white transition-all ease-in-out'> Events </h4>

                </div>
                <div className='h-full w-2/6 flex flex-col gap-4'>
                
                <h3 className='text-white text-lg font-semibold'>Partners</h3>
                  <h4 className='text-white/40 text-base font-normal w-fit hover:text-white transition-all ease-in-out'> Funding </h4>
                  <h4 className='text-white/40 text-base font-normal w-fit hover:text-white transition-all ease-in-out'> Funding </h4>
                  <h4 className='text-white/40 text-base font-normal w-fit hover:text-white transition-all ease-in-out'> Funding </h4>

                </div>
                <div className='h-full w-2/6 flex flex-col gap-4'>
                
                <h3 className='text-white text-lg font-semibold'>Legal</h3>
                  <h4 className='text-white/40 text-base font-normal w-fit hover:text-white transition-all ease-in-out'> Privacy Policy  </h4>
                  <h4 className='text-white/40 text-base font-normal w-fit hover:text-white transition-all ease-in-out'> Terms of Service </h4>
                  <h4 className='text-white/40 text-base font-normal w-fit hover:text-white transition-all ease-in-out'> Terms of Use </h4>

                </div>
              </div>

              </div>
              <div className='min-h-fit min-w-full py-2 border-t border-white/20'></div>

                <div className='flex flex-row w-full justify-between items-center'>
                <div className='flex flex-col w-fit h-fit items-center center'>
                  <h2 className='text-white text-sm font-semibold'>© 2024 Nexus. All Rights Reserved. </h2>
                </div>
                <div className=' flex flex-row w-fit gap-7'>
                  <div className='p-3 rounded-full border border-white/30'>
                  <Image src={TwitterIcon} width={"1rem"} height={"1rem"} />
                  </div>
                  <div className='p-3 rounded-full border border-white/30'>
                  <Image src={FacebookIcon} width={"1rem"} height={"1rem"} />
                  </div>
                  <div className='p-3 rounded-full border border-white/30'>
                  <Image src={LinkedInIcon} width={"1rem"} height={"1rem"} />
                  </div>
               
                </div>  
                </div>
                

            </div>
          </section>
        
        </>
    )
}

export default Footer;