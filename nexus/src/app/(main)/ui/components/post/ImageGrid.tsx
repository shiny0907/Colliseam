import { truncate } from "fs";
import type { StaticImport } from "next/dist/shared/lib/get-img-props";
import Image from "next/image";
export default function ImageGrid({ images }: { images: string[] | StaticImport[] }) {
  return (
    <>
      {images.length === 1 && (
        <div className="relative w-full h-96 mt-4">
          <Image fill src={images[0]} alt="Post Image" className="object-cover rounded-2xl" />
        </div>
      )}
      {images.length === 2 && (
        <div className="grid grid-cols-2 gap-[0.1rem] mt-4 rounded-2xl h-96 overflow-hidden">
          <div className="relative w-full h-full">
            <Image fill src={images[0]} alt="Post Image" className="object-cover" />
          </div>
          <div className="relative w-full h-full">
            <Image fill src={images[1]} alt="Post Image" className="object-cover" />
          </div>
        </div>
      )}
      {images.length === 3 && (
        <div className="grid grid-cols-2 relative gap-[0.1rem] mt-4 rounded-2xl overflow-hidden">
          <div className="relative h-96 w-full">
            <Image fill src={images[0]} alt="Post Image" className="object-cover" />
          </div>
          <div className="grid grid-rows-2 relative gap-[0.1rem] h-96">
            <div className="relative w-full h-full">
              <Image fill src={images[1]} alt="Post Image" className="object-cover" />
            </div>
            <div className="relative w-full h-full">
              <Image fill src={images[2]} alt="Post Image" className="object-cover" />
            </div>
          </div>
        </div>
      )}
      {images.length >= 4 && (
        <div className="grid grid-cols-2 gap-[0.1rem] mt-4 rounded-2xl overflow-hidden">
          {images.slice(0, 4).map((image, index) => {
            return (
              <div className="relative w-full h-48">
                <Image fill key={index} src={image} alt="Post Image" className="object-cover" />
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
