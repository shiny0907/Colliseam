"use client";
import { useCallback } from "react";

import Image from "next/image";
import Default from "public/images/default-jobs.jpg";

export default function AvatarChange({
  avatar,
  setAvatar,
  avatarEntry,
  newAvatarEntry,
  className,
  size,
  imgSize,
}: {
  avatar: File | null;
  setAvatar: (file: File | null) => void;
  avatarEntry: React.RefObject<HTMLInputElement | null>;
  newAvatarEntry: () => void;
  className?: string;
  size?: number;
  imgSize?: number;
}) {
  return (
    <div className={`flex w-full justify-center ${className}`}>
      <label className={`group relative size-${size || 32} cursor-pointer rounded-full bg-blackLight`}>
        <svg
          className={`absolute left-0 top-0 z-20 size-${size || 32} rounded-full bg-black/50 stroke-white p-12 opacity-0 duration-200 group-hover:opacity-100`}
          width="26"
          height="26"
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M20.173 10.4274L25.573 15.8274M6.6731 29.3274L13.2221 28.0078C13.5697 27.9378 13.889 27.7666 14.1397 27.5157L28.8002 12.8472C29.5031 12.1439 29.5026 11.0039 28.7991 10.3012L25.6935 7.1991C24.9903 6.49669 23.8509 6.49717 23.1483 7.20016L8.48624 21.8702C8.23602 22.1206 8.06517 22.4392 7.99505 22.7861L6.6731 29.3274Z"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        {avatar && typeof avatar === "object" && (
          <Image
            src={URL.createObjectURL(avatar)}
            width={imgSize || 100}
            height={imgSize || 100}
            alt="Uploaded Cover Page"
            className={`absolute left-0 top-0 z-10 size-${size || 32} rounded-full object-cover`}
            onLoad={() => URL.revokeObjectURL(URL.createObjectURL(avatar))}
          />
        )}
        {!avatar && (
          <Image
            src={Default}
            width={imgSize || 100}
            height={imgSize || 100}
            alt="Avatar"
            className={`absolute left-0 top-0 z-10 size-${size || 32} rounded-full border-[3px] border-black`}
          />
        )}

        <input name="avatar" type="file" ref={avatarEntry} className="hidden" onChange={newAvatarEntry} />
      </label>
    </div>
  );
}
