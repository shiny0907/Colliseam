export default function AboutUserCard({user}) {
    return(
            <div className="flex flex-col space-y-4 w-fit h-max ">
                <div className="w-fit h-max ">
                  <img  className="w-auto h-auto rounded-full" alt={`${user.username}'s profile picture`} src={user.img === null ? "https://daisyui.com/images/stock/photo-1534528741775-53994a69daeb.jpg" : user.img} />
                </div>

                <div className="flex flex-col space-y w-fit h-max ">
                  <div>
                    <h1 className="text-2xl font-bold mb-2">@{user.username}</h1>
                  </div>
                  
                  <div>
                    <h1 className="text-xl font-semibold">About</h1>
                    <p className="text-lg">{user.bio}</p>
                  </div>
                  
                  <div>
                    <h1 className="text-xl font-semibold">Interests</h1>
                    <p className="text-lg">{user.interests}</p>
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
    )
}