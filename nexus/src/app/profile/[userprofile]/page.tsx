import styles from '@/app/ui/styles.module.css';


export default async function ProfileDetails({ params }: { params: { userprofile: string } }) {

  return (
    <section className="flex flex-row space-x-10 h-full py-12 px-12 ">
        
          <div className="flex flex-col bg-neutral-content p-4 rounded-lg w-80 h-1/3">
              <div className="flex flex-col space-y-4 w-fit h-max ">
                <div className="w-fit h-max ">
                  <img  className="w-auto h-auto rounded-full" alt={`${params.userprofile}'s profile picture`} src="https://daisyui.com/images/stock/photo-1534528741775-53994a69daeb.jpg" />
                </div>

                <div className="flex flex-col space-y w-fit h-max ">
                  <div>
                    <h1 className="text-2xl font-bold mb-2">@{params.userprofile}</h1>
                  </div>
                  
                  <div>
                    <h1 className="text-xl font-semibold">About</h1>
                    <p className="text-lg">Hello! Welcome to my profile.</p>
                  </div>
                  
                  <div>
                    <h1 className="text-xl font-semibold">Interests</h1>
                    <p className="text-lg">I am a student at xyz High School, and in my freetime I work on websites.</p>
                  </div>

                  <div>
                    <h1 className="text-xl font-semibold">Socials</h1>
                    <div className="flex flex-col">
                      <div>
                        <p className="inline-block">Website: </p>
                      </div>
                      <div>
                        <p className="inline-block">Instagram</p>
                      </div>
                    </div>
                  </div>

                </div>

              </div>
          </div>

          <div className={`grid grid-flow-row grid-cols-2 md:grid-cols-4 gap-4 p-2 w-full rounded-lg border-2 border-neutral-content`}>
            <div className="w-full col-span-2 justify-items-center p-4 rounded-lg bg-neutral-100 h-max">
              <h1 className="text-xl font-semibold">Level 1</h1>  
              <p className="text-lg font-medium"> 1 / 100xp </p>
              <progress className="progress progress-primary w-56" value={50} max="100"></progress>
            </div>

            <div className="col-span-2 justify-items-center p-4 rounded-lg bg-neutral-100 h-max md:h-1/5 transition-all duration-150 ease-in-out hover:scale-105 hover:cursor-pointer">
              <h1 className="w-full text-xl font-semibold">Achievements</h1>
              <h2 className="text-lg font-medium">Latest Achievement</h2>
              <p className={` text-base font-bold inline-flex`}><span className={`${styles.infRotate} absolute`}>&#x2B50;</span> <span className='translate-x-6'>First user</span></p> 
            </div>

            


          </div>
      
    </section>
  );
}
