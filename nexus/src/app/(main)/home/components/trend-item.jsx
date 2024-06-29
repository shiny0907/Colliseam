import Image from "next/image";

export default function TrendItem({ title, description, image, link, source, date }) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex flex-col pr-1">
        <h1 className={`text-lg font-semibold`}>{title}</h1>
        <p className={`font-medium text-xs opacity-80`}>{description}</p>
      </div>
      <div className="shimmer flex rounded-xl w-[4.75rem] h-[3.5rem] bg-blackLight">
        {image && <Image src={image} alt="" width={100} className="object-contain" />}
      </div>
    </div>
  );
}
