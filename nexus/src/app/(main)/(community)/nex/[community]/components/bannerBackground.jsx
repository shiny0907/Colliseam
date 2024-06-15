"use client";
import { useState, useEffect } from "react";
import { FastAverageColor } from "fast-average-color";
import Loading from "@/app/(main)/ui/components/loading";

export default function BannerBackground({ avatarUrl, bannerUrl, communityName }) {
  const [bannerBackground, setBannerBackground] = useState(null);
  const [inverseBannerColor, setInverseBannerColor] = useState("black");
  useEffect(() => {
    const fac = new FastAverageColor();

    if (!bannerUrl) {
      fac.getColorAsync(avatarUrl).then((color) => {
        setBannerBackground(color.hex);
        setInverseBannerColor(color.isDark ? "white" : "black");
        // const inverseColor = color.value.map((value) => 255 - value);
        // setInverseBannerColor(`rgb(${inverseColor.join(",")})`);
      });
    } else {
      setBannerBackground(`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/banners/${bannerUrl}`);
    }
  }, [bannerUrl, avatarUrl]);

  return (
    <>
      {!bannerBackground ? (
        <Loading />
      ) : (
        <div
          style={{
            background: bannerUrl ? `url(${bannerBackground})` : bannerBackground,
          }}
          className="w-full flex-grow bg-cover bg-center bg-no-repeat rounded-t-2xl items-center justify-center flex flex-col p-4"
        >
          {!bannerUrl && (
            <>
              <div style={{ background: inverseBannerColor }} className="rounded-full w-24 h-24 relative">
                <img src={avatarUrl} alt="avatar" className="rounded-full" />
              </div>
              <h1
                className="text-2xl font-bold"
                style={{
                  color: inverseBannerColor,
                }}
              >
                {communityName}
              </h1>
            </>
          )}
        </div>
      )}
    </>
  );
}
