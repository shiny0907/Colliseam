

export default function CommunitiesIn({user, commsIn}){
    return (
        <div className="col-span-2 justify-items-center p-4 rounded-lg bg-neutral-100 h-full md:h-4/6 transition-all duration-150 ease-in-out hover:scale-105 hover:cursor-pointer">
            <h1 className="w-full text-xl font-semibold">{user}'s Communities</h1>
            <div className="grid grid-cols-2 grid-rows-4">
                {commsIn && commsIn.map((comm) => {
                    <p key={comm} className="text-lg font-medium">{comm}</p>

                })}
                
                <p className="text-lg font-medium">Nexus Creators</p>
                <p className="text-lg font-medium">Nexus Learn</p>
                <p className="text-lg font-medium">NextJS</p>
                <p className="text-lg font-medium">Skibidi Bop</p>
            </div>
        </div>
    )
}