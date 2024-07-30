import Image from "next/image";
import Link from "next/link";
import LinesEllipsis from "react-lines-ellipsis";
import { Message, Follow } from "./profileIcons";
import { Tooltip } from "@nextui-org/react";
import logo from "../../../../../public/nexusbrand/iconTransparentbg.svg";

const CustomTooltip = ({
  children,
  openDelay = 500,
  closeDelay = 200,
  variant = "normal",

  // Props for normal Variant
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

  // Props for Tag Variant
}) => {
  return (
    <>
      {variant === "normal" && (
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
                  <button className="flex items-center rounded-full bg-white px-4 py-2 text-sm font-bold text-black hover:bg-primary hover:text-white">
                    Follow
                  </button>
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
                  <p>
                    <strong>{userFollowers}</strong> <span className="opacity-70">Followers</span>
                  </p>
                  <p>
                    <strong>{userFollowing}</strong> <span className="opacity-70">Following</span>
                  </p>

                  <p className="ml-auto flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-sm">
                    <Image src={logo} className="size-5" alt="nexus logo" /> <strong>{userPoints}</strong>
                  </p>
                </div>
              </div>
            </main>
          }
        >
          {children}
        </Tooltip>
      )}

      {variant === "tag" && (
        <Tooltip
          delay={openDelay}
          closeDelay={closeDelay}
          placement="bottom-start"
          content={
            <main className="w-96 -translate-x-3 rounded-xl border-[1px] border-blackLight bg-black p-4 text-white shadow-2xl">
              <nav className="flex items-center justify-between text-2xl font-bold">
                <h1>Tag Title</h1>
              </nav>

              <div className="mt-3 text-sm font-medium">
                <LinesEllipsis
                  text={"this is tag description, this is tag description, this is tag description, this is tag description, this is tag description"}
                  maxLine="3"
                  ellipsis="..."
                  trimRight
                  basedOn="letters"
                />
                <div className="mt-3 flex items-center gap-2 text-sm">
                  <p>
                    <strong>2</strong> <span className="opacity-70">Followers</span>
                  </p>
                  <p>
                    <strong>8</strong> <span className="opacity-70">Following</span>
                  </p>
                  <p className="ml-auto opacity-70">Improve Tag Info</p>
                </div>
                <button className="mt-3 w-full rounded-full bg-white py-2 text-center text-base font-bold text-black hover:bg-primary hover:text-white">
                  Follow
                </button>
              </div>
            </main>
          }
        >
          {children}
        </Tooltip>
      )}
    </>
  );
};
export default CustomTooltip;
