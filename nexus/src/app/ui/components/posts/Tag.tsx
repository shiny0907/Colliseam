import Link from "next/link";

export default function Tag({
  backgroundColor,
  textColor,
  name,
  link = "",
  className = "",
}: {
  backgroundColor: string;
  textColor: string;
  name: string;
  link?: string;
  className?: string;
}) {
  return (
    <Link
      href={`${link === "" ? "" : link}`}
      className={`w-max px-2 py-1 text-xs ${backgroundColor ? `bg-${backgroundColor}` : `bg-gray`} ${textColor ? `text-${textColor} ` : `text-white`} rounded-full p-1`}
    >
      <p className={`${className}`}>{name}</p>
    </Link>
  );
}
