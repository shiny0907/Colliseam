import Image from "next/image";
import Link from "next/link";
import image404 from "../../public/images/error-404.webp";

export default function Error() {
  return (
    <div className={`font-bold h-screen w-full flex flex-col items-center justify-center text-[#1e1e1e] space-y-4`}>
      <Image src={image404} width={350} height={"auto"} />
      <div className="text-center w-1/3 flex flex-col justify-center items-center space-y-4">
        <h1 className="text-5xl font-bold ">Page not found</h1>
        <p className="text-sm font-semibold text-[#1e1e1e] text-opacity-50">The page you were looking for was not found.</p>

        <Link
          href="/"
          className="bg-[#1736A6] py-2.5 px-5 rounded-full text-base text-[#ffffff] "
          // transition-all duration-100 ease-in-out hover:bg-blue-700 hover:scale-105
        >
          Go Home
        </Link>
      </div>
    </div>
  );
}
