"use client";
import Image from "next/image";
import Loading from "../../ui/components/loading";
import { useState, useEffect } from "react";
import { FastAverageColor } from "fast-average-color";
import { Follow, Portfolio, Message, Edit } from "../../ui/components/profileIcons";
import { UserFollowButton } from "../../ui/components/followButtons";
import { FaCheck } from "react-icons/fa6";
import { IoEllipsisHorizontal } from "react-icons/io5";
import { useRouter } from "next/navigation";
import { useFollowUpdate } from "@/app/(main)/utils/globalStates";
import { useProfile } from "@/lib/store/zustand/user";

export default function BannerCard({
  initialFollowing,
  isFollowedBy,
  isSelf,
  profileData,
}: {
  initialFollowing: boolean;
  isFollowedBy: boolean;
  isSelf: boolean;
  profileData?: any;
}) {
  // Show the profile being viewed; fall back to the logged-in user's own profile
  const { profile: myProfile } = useProfile();
  const profile = profileData || myProfile;
  const fac = new FastAverageColor();
  const router = useRouter();

  const [bannerBackground, setBannerBackground] = useState<string | null>(null);
  const [disableButton, setDisableButton] = useState(false);
  const { followUpdated, setFollowUpdated } = useFollowUpdate();
  // const [dmCreated, setDmCreated] = useState(true);

  useEffect(() => {
    if (followUpdated) {
      setFollowUpdated(false);
    }
  }, [followUpdated]);

  useEffect(() => {
    // First check if we have a banner
    if (profile?.banner_url) {
      setBannerBackground(`http://localhost:54321/storage/v1/object/public/banner/${profile?.banner_url}`);
    }
    // If no banner, fall back to generating a color from avatar
    else if (profile?.avatar_url) {
      fac
        .getColorAsync(`http://localhost:54321/storage/v1/object/public/avatars/${profile?.avatar_url}`)
        .then((color) => {
          setBannerBackground(color.hex);
        })
        .catch((error) => {
          console.error("Error getting avatar color:", error);
          setBannerBackground("#222222"); // Default fallback color
        });
    } else {
      // No banner or avatar available
      setBannerBackground("#222222");
    }
  }, [profile?.banner_url, profile?.avatar_url]);

  const disableBtn = () => {
    setDisableButton(true);
    setTimeout(() => {
      setDisableButton(false);
    }, 3000);
  };

  return (
    <section
      style={{
        background: bannerBackground
          ? bannerBackground.startsWith("http")
            ? `url(${bannerBackground}) center/cover no-repeat`
            : bannerBackground
          : "#000000",
      }}
      className="flex h-80 w-full rounded-2xl"
    >
      {!bannerBackground ? (
        <Loading />
      ) : (
        <div className="flex h-[22.5%] w-full items-center self-end rounded-b-2xl border border-blackLighter bg-black px-5 pt-3">
          <Image
            src={`http://localhost:54321/storage/v1/object/public/avatars/${profile?.avatar_url || "default-avatar.png"}`}
            width={128}
            height={128}
            alt="Avatar"
            className="size-30 bottom-0 h-40 w-40 self-end rounded-full border-[3px] border-black"
          />
          <div className="ml-4 pb-2">
            <h1 className="text-2xl font-bold text-white">{profile?.full_name}</h1>
            <h2 className="pb-3 text-sm font-medium text-white opacity-75">@{profile?.username}</h2>
          </div>
          <div className="ml-auto flex pb-3">
            {isSelf ? (
              <button
                onClick={() => router.push("/settings/profile")}
                className="mr-2 flex items-center rounded-full border border-white/50 px-4 py-2 text-sm font-bold text-white hover:bg-white hover:text-black"
              >
                {/* <Edit size="1.5em" className="mr-1" /> */}
                Edit Profile
              </button>
            ) : (
              <UserFollowButton
                targetUsername={profile?.username!}
                initialIsFollowing={initialFollowing}
                initialIsFollowed={isFollowedBy}
                reload={followUpdated}
                classNames={{
                  base: "mr-2",
                }}
              />
            )}
            <button
              onClick={() => {}}
              className={`${disableButton ? `disabled` : `enabled`} mr-2 flex items-center justify-center rounded-full border border-white/50 p-2 font-bold text-white hover:bg-white hover:text-black`}
            >
              <Message size="1.25em" />
            </button>

            <button className="mr-2 flex items-center justify-center rounded-full border border-white/50 p-2 font-bold text-white hover:bg-white hover:text-black">
              <IoEllipsisHorizontal size="1.25em" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
