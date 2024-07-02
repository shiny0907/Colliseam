"use client";
import { useState, useEffect } from "react";
import { FastAverageColor } from "fast-average-color";
import Loading from "../../ui/components/loading";
import Image from 'next/image'

export default function BannerCard({ bannerUrl, username, fullname, avatarUrl }) {
  const [bannerBackground, setBannerBackground] = useState(null);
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
        background: bannerBackground && bannerBackground.startsWith("http") ? `url(${bannerBackground})` : bannerBackground,
      }}
      className="w-full rounded-2xl h-72 flex"
    >
      {!bannerBackground ? (
        <Loading />
      ) : (
        <div className="bg-black border border-blackLight w-full h-[22.5%] px-4 pt-2 flex items-center self-end rounded-b-2xl">
          <img src={avatarUrl} alt="Avatar" className="w-32 h-32 rounded-full self-end bottom-0 border-black border-[3px]" />
          <div className="ml-4 pb-2">
            <h1 className="text-white font-bold text-2xl">{fullname}</h1>
            <h2 className="text-white font-semibold text-sm opacity-50">@{username}</h2>
          </div>
          <ul className="flex ml-auto pb-2">
            <li className="text-white font-bold text-sm rounded-full px-4 py-2 mr-2 border-[#ffffff50] border">View Work Profile</li>
            <li className="text-white font-bold text-sm rounded-full px-4 py-2 border-[#ffffff50] border">Message</li>
          </ul>
        </div>
      )}
    </section>
  );
}
