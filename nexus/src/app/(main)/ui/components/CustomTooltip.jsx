import Image from "next/image";
import Link from "next/link";
import LinesEllipsis from "react-lines-ellipsis";
import { Message, Follow } from "./profileIcons";
import { Tooltip } from "@nextui-org/react";
import logo from "../../../../../public/nexusbrand/iconTransparentbg.svg";

const CustomTooltip = ({
  children,
  profilePicture,
  displayName,
  href,
  username,
  userTitle,
  userSubtitle,
  userBio,
  userFollowers,
  userFollowing,
  userPoints,
  userSkills,
  openDelay = 500,
  closeDelay = 200,
}) => {
  return (
    <Tooltip
      delay={openDelay}
      closeDelay={closeDelay}
      placement="bottom-start"
      content={
        <main className="w-96 -translate-x-3 rounded-xl border-[1px] border-blackLight bg-black p-4 text-white shadow-2xl">
          <nav className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Image src={profilePicture} alt="UserProfile" width={300} height={300} className="size-12 rounded-full" />
              <div className="flex flex-col gap-1">
                <Link href={href} className="text-base font-bold leading-tight">
                  {displayName}
                </Link>
                <Link href={href} className="text-sm leading-tight opacity-50">
                  @{username}
                </Link>
              </div>
            </div>
            <div className="flex gap-1">
              <div className="flex size-10 items-center justify-center rounded-full border border-[#ffffff50] p-[.6rem]">
                <Message />
              </div>
              <div className="flex size-10 items-center justify-center rounded-full border border-[#ffffff50] p-[.6rem]">
                <Follow />
              </div>
            </div>
          </nav>

          <div className="mt-3">
            <h1 className="textbase font-bold leading-snug">{userTitle}</h1>
            <h2 className="text-sm font-semibold opacity-75">{userSubtitle}</h2>

            <div className="mt-3 text-sm font-medium">
              <LinesEllipsis text={userBio} maxLine="3" ellipsis="..." trimRight basedOn="letters" />
            </div>

            <ol className="mt-3 flex flex-wrap items-center gap-2">
              {userSkills.map((tagName, i) => (
                <li key={i} className="rounded-full bg-blackLight px-2 py-1 text-sm">
                  {tagName}
                </li>
              ))}
            </ol>

            <div className="mt-3 flex items-center gap-2">
              <p className="text-sm">
                <strong>{userFollowers}</strong> Followers
              </p>
              <p className="text-sm">
                <strong>{userFollowing}</strong> Following
              </p>
              <p className="ml-auto flex items-center gap-1 rounded-full bg-[linear-gradient(97deg,_#2746E6_0%,_#9E00FF_99.79%)] px-3 py-1 text-sm">
                <Image src={logo} className="size-5" alt="nexus logo" /> <strong>{userPoints}</strong>
              </p>
            </div>
          </div>
        </main>
      }
    >
      {children}
    </Tooltip>
  );
};
export default CustomTooltip;
