"use client";
import type { bodyData } from "./types";
import Carousel from "./Carousel";
import ImageGrid from "./ImageGrid";
import MiniThumbnail from "./MiniThumbnail";

export default function PostBody({ title, content, images, isQuestion }: bodyData) {
  const numberOfImages = images.length;
  const firstImage = images[0];

  const miniThumbnailData = {
    image: firstImage,
    length: numberOfImages,
  };

  if (isQuestion) {
    return (
      <div className="grid grid-cols-4">
        <div className="col-start-1 col-end-4 mr-4">
          <h2 className="font-bold text-textColor">{title}</h2>
          <p className="text-sm font-medium text-textColor">{content}</p>
        </div>
        <div className="col-start-4 col-end-5">
          <MiniThumbnail {...miniThumbnailData} />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      <h2 className="font-bold text-textColor">{title}</h2>
      <p className="text-sm font-medium	text-textColor">{content}</p>
      <ImageGrid images={images} />
    </div>
  );
}
