import Image from "next/image";

import defualtAvatar from "../../../../../public/images/default-jobs.jpg";

const friends = () => {
  return (
    <>
      <nav className="flex items-center justify-between border-t border-blackLight px-3 pt-5">
        <h1 className={`text-xl font-bold`}>Friends</h1>
        <button className="text-sm opacity-50">View All</button>
      </nav>

      <div className="flex flex-col gap-1">
        {[1, 2, 3, 4, 5].map((data) => (
          <div className="flex w-full items-center justify-between rounded-xl px-3 py-3 hover:bg-blackLight">
            <div className="flex items-center gap-2">
              <Image src={defualtAvatar} alt="UserProfile" width={300} height={300} className="size-12 rounded-full" />
              <div className="flex flex-col gap-1">
                <h1 className="text-base font-bold leading-tight">Ayannagorimsn</h1>
                <h2 className="text-xs leading-tight opacity-75">Online 5 mins ago</h2>
              </div>
            </div>

            <button className="h-min rounded-full border border-white/50 px-4 py-2 text-sm font-bold text-white hover:bg-white hover:text-black">
              Message
            </button>
          </div>
        ))}
      </div>
    </>
  );
};

export default friends;
