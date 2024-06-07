"use client";
import type { bodyData } from "./types";
import Carousel from "./Carousel";
import ImageGrid from "./ImageGrid";
import MiniThumbnail from "./MiniThumbnail";
import { useState } from "react";

export default function PostBody({ title, content, images, isQuestion }: bodyData) {
  const numberOfImages = images.length;
  const firstImage = images[0];

  let [layoutMode, changeLayout] = useState('big')

  const miniThumbnailData = {
    image: firstImage,
    length: numberOfImages,
  };

  switch (layoutMode) {

    case 'compact':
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
    
    case 'big':
      return (
        <div className="flex flex-col">
          <h2 className="font-bold text-textColor">{title}</h2>
          <p className="text-sm font-medium	text-textColor">{content}</p>
          {images.length > 4 ? <Carousel images={images} /> : <ImageGrid images={images} />}
        </div>
  );
  }
}
