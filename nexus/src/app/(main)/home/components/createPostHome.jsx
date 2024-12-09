
export default function createPostHome()
{
    return(
        <>
          <div className="w-full flex-col gap-2 border-b border-blackLight p-4">
            <div className="flex h-[48px] w-full gap-2">
              {/* later get the avatar from the user's profile */}
              {/* <Image src={ShinyAvatar} className="w-[48px] h-[48px] rounded-[500px]" alt="Avtr"/> */}
              <div className="w-full">
                <h2 className="text-base font-semibold text-white">Shiny0907</h2>
                <div className="flex gap-2">
                  <h2 className="rounded-full bg-primary px-2 py-[3px] text-xs font-normal text-white">Type of Post</h2>
                  <h2 className="rounded-full bg-blackLighter px-2 py-[3px] text-xs font-normal text-white">+ Add Tags</h2>
                  <h2 className="rounded-full py-[3px] text-xs font-normal text-white/60">Max 5 Tags</h2>
                </div>
              </div>
            </div>
            <div className="w-full flex-col gap-y-2 pt-5">
              <h2 className="mb-3 cursor-pointer text-sm font-semibold text-white/60">Title (Optional)</h2>
              <h2 className="cursor-pointer text-sm font-normal text-white/60">Write Something...</h2>
            </div>
            {/* <div className="flex gap-5 w-full">
              <Image src={Image2Add} width={25} height={25} className="w-[25px] h-[25px]" alt="Add Icon"/>
              <Image src={Image3Smily} width={25} height={25} className="w-[25px] h-[25px]" alt="Smiley Face Icon"/>
              <Image src={Image1Bar} width={25} height={25} className="w-[25px] h-[25px]" alt="Chart Icon"/>
            </div> */}
          </div>
        </>
    );
}