"use client";
import { useState, useEffect } from "react";
import { FastAverageColor } from "fast-average-color";

export default function BannerCard({ bannerUrl, username, fullname, avatarUrl }) {
  const [bannerBackground, setBannerBackground] = useState("red");
  useEffect(() => {
    const fac = new FastAverageColor();

    if (!bannerUrl) {
      fac.getColorAsync(avatarUrl).then((color) => {
        setBannerBackground(color.hex);
      });
    } else {
      setBannerBackground(`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/banners/${bannerUrl}`);
    }
  }, [bannerUrl, avatarUrl]);

  return (
    <section
      style={{
        background: bannerBackground.startsWith("http") ? `url(${bannerBackground})` : bannerBackground,
      }}
      className="w-full rounded-2xl h-72 flex"
    >
      <div className="bg-componentBackground w-full h-1/5 px-4 py-2 flex items-center self-end rounded-b-2xl">
        <img src={avatarUrl} alt="Avatar" className="w-24 h-24 rounded-full self-end bottom-0 border-white border-2" />
        <div className="ml-4">
          <h1 className="text-textColor font-bold text-xl">{fullname}</h1>
          <h2 className="font-medium text-sm">@{username}</h2>
        </div>
        <ul className="flex ml-auto">
          <li className="text-textColor font-bold text-sm rounded-full px-4 py-2 mr-2 border-black border">View Work Profile</li>
          <li className="text-textColor font-bold text-sm rounded-full px-4 py-2 border-black border">Message</li>
        </ul>
      </div>
    </section>
  );
}
