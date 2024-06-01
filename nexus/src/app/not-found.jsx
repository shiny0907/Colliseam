import Image from "next/image";
import Link from "next/link";
import image404 from "../../public/images/error-404.webp";

export default function Error() {
  return (
    <div className={`font-bold h-screen w-full flex flex-col items-center justify-center text-[#1e1e1e] space-y-4`}>
      <Image src={image404} width={350} height={"auto"} />
      <div className="text-center w-1/3 flex flex-col justify-center items-center">
        <h1 className="text-4xl font-bold text-[#1E1E1E] mt-8">Page Not Found</h1>
        <p className="my-4 text-sm w-3/5 text-[#142B56]">The page you were looking for was not found.</p>
        <Link
          href="/"
          className="bg-[#1736A6] px-6 py-2 rounded-full text-sm text-sky-200 transition-all duration-100 ease-in-out hover:bg-blue-700 hover:scale-105"
        >
          Go Home
        </Link>
      </div>
    </div>
  );
}
