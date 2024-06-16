import Image from "next/image";

export default function JobsItem({ title, description, image, link, source, date }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex rounded-full w-[4rem] h-[4rem] bg-blackLight shrink-0">
        <Image src={image} alt="" width={100} height={"auto"} className="object-cover rounded-full border-none" />
      </div>

      <div className="flex flex-col">
        <h1 className={`text-lg font-semibold leading-tight`}>{title}</h1>
        <p className={`text-xs font-medium opacity-80`}>
          {description}
          <br />
          {date}
        </p>
      </div>
    </div>
  );
}
