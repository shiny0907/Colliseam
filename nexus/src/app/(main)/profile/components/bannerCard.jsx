"use client";
import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { FastAverageColor } from "fast-average-color";
import Loading from "../../ui/components/loading";
import { Follow, Portfolio, Message, Edit } from "../../ui/components/profileIcons";
import { FaCheck } from "react-icons/fa6";
import { IoEllipsisHorizontal } from "react-icons/io5";
import { useRouter } from "next/navigation";

export default function BannerCard({ bannerUrl, username, fullname, avatarUrl, initialFollowing, isFollowedBy, isSelf }) {
  const supabase = createClient();
  const fac = new FastAverageColor();
  const router = useRouter();

  const [bannerBackground, setBannerBackground] = useState(null);
  const [isFollowing, setIsFollowing] = useState(initialFollowing);
  const [disableButton, setDisableButton] = useState(false);
  const [dmCreated, setDmCreated] = useState(true);

  useEffect(() => {
    if (!bannerUrl) {
      fac.getColorAsync(avatarUrl).then((color) => {
        setBannerBackground(color.hex);
      });
    } else {
      setBannerBackground(`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/banners/${bannerUrl}`);
    }
  }, [bannerUrl, avatarUrl]);

  async function toggleFollow() {
    const { data, error } = await supabase.rpc("toggle_follow", {
      target_username: username,
    });
    if (error) {
      console.log("Error toggling follow: ", error.message);
      return;
    }

    setIsFollowing(data);
  }

  const checkDMCreated = async () => {
    const { data: {user}, error: userError} = await supabase.auth.getUser();
    try{
      const { data: profileData, error: profileError } = await supabase.from('profiles').select('id').eq('username', username);
      const { data, error } = await supabase
        .from('active_messages')
        .select('*')
        .eq('recipient_id', profileData[0].id);
      
      if (error) throw error;
      if(profileError) throw profileError;
      
      if(data.length > 0) {
        disableBtn();
        router.push(`/messages/u/${username}`);
      } else {
        goToCreateMessages();
      }
    } catch(error) {
      console.log
    }
  }
  

  async function goToCreateMessages() {
    const { data: {user}, error: userError} = await supabase.auth.getUser();
    try{
      const { data: profileData, error: profileError } = await supabase.from('profiles').select('id').eq('username', username);
      const { data, error } = await supabase
        .from('active_messages')
        .insert([{
          user_id: user.id,
          recipient_id: profileData[0].id,
        }])
        .select()
      
      if (error) throw error;
      if(profileError) throw profileError;
      
      disableBtn();
      router.push(`/messages/u/${username}`);
      
    } catch(error) {
      console.log(error);
    }
  }

  const disableBtn = () => {
    setDisableButton(true);
    setTimeout(() => {
      setDisableButton(false);
    }, 3000);
  }

  

  return (
    <section
      style={{
        background: bannerBackground && bannerBackground.startsWith("http") ? `url(${bannerBackground})` : bannerBackground,
      }}
      className="flex h-72 w-full rounded-2xl"
    >
      {!bannerBackground ? (
        <Loading />
      ) : (
        <div className="flex h-[22.5%] w-full items-center self-end rounded-b-2xl border border-blackLight bg-black px-5 pt-3">
          <img src={avatarUrl} alt="Avatar" className="bottom-0 h-32 w-32 self-end rounded-full border-[3px] border-black" />
          <div className="ml-4 pb-2">
            <h1 className="text-2xl font-bold text-white">{fullname}</h1>
            <h2 className="text-sm text-white font-medium opacity-75 pb-3">@{username}</h2>
          </div>
          <div className="ml-auto flex pb-3">
            
            {isSelf ? (
              <button onClick={() => router.push('/profile/edit')} className="mr-2 flex items-center rounded-full border border-white/50 px-4 py-2 text-sm font-bold text-white hover:bg-white hover:text-black">
                {/* <Edit size="1.5em" className="mr-1" /> */}
                Edit Profile
              </button>
            ) : (
              <>
                {isFollowing ? (
                  <>
                    <button
                      className="mr-2 flex items-center rounded-full border border-white/50 px-4 py-2 text-sm font-bold text-white hover:bg-danger hover:border-danger hover:text-white"
                      onClick={toggleFollow}
                    >
                      {/* <Follow size="1.5em" className="mr-1" followed /> */}
                      Followed
                    </button>
                    <button onClick={checkDMCreated} className={`${disableButton ? `disabled` : `enabled`} mr-2 flex items-center justify-center rounded-full border border-white/50 p-2 font-bold text-white hover:bg-white hover:text-black`}>
                      <Message size="1.25em" />
                    </button>
                  </>
                ) : (
                  <>
                    {isFollowedBy ? (
                      <button
                        className="mr-2 flex items-center rounded-full bg-white px-4 py-2 text-sm font-bold text-white hover:bg-primary hover:text-white"
                        onClick={toggleFollow}
                      >
                        {/* <Follow size="1.5em" className="mr-1" /> */}
                        Follow Back
                      </button>
                    ) : (
                      <button
                        className="mr-2 flex items-center rounded-full bg-white px-4 py-2 text-sm font-bold text-black hover:bg-primary hover:text-white"
                        onClick={toggleFollow}
                      >
                        {/* <Follow size="1.5em" className="mr-1" /> */}
                        Follow
                      </button>
                    )}
                  </>
                )}
              </>
            )}
            <button className="mr-2 flex items-center justify-center rounded-full border border-white/50 p-2 font-bold text-white hover:bg-white hover:text-black">
              <IoEllipsisHorizontal size="1.25em" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
