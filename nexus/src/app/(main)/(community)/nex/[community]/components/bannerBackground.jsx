"use client";
import { useState, useEffect } from "react";
import { FastAverageColor } from "fast-average-color";
import Image from "next/image";

export default function BannerBackground({ avatarUrl, bannerUrl, communityName }) {
  const [bannerBackground, setBannerBackground] = useState("red");
  const [inverseBannerColor, setInverseBannerColor] = useState("black");
  useEffect(() => {
    const fac = new FastAverageColor();

    if (!bannerUrl) {
      fac.getColorAsync(avatarUrl).then((color) => {
        setBannerBackground(color.hex);
        const inverseColor = color.value.map((value) => 255 - value);
        setInverseBannerColor(`rgb(${inverseColor.join(",")})`);
      });
    } else {
      setBannerBackground(`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/banners/${bannerUrl}`);
    }
  }, [bannerUrl, avatarUrl]);

  return (
    <div
      style={{
        background: bannerUrl ? `url(${bannerBackground})` : inverseBannerColor,
      }}
      className="w-full flex-grow bg-cover bg-center bg-no-repeat rounded-t-2xl items-center justify-center flex p-4 gap-4"
    >
      {!bannerUrl && (
        <>
          <Image src={avatarUrl} alt="avatar" width={100} height={100} className="rounded-full" />
          <h1
            className="text-6xl font-bold"
            style={{
              color: bannerBackground,
            }}
          >
            {communityName}
          </h1>
        </>
      )}
    </div>
  );
}
