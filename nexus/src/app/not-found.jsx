import Image from "next/image";
import Link from "next/link";
import image404 from "../../public/images/error-404.webp";

export default function Error() {
  return (
    <div className={`font-bold h-screen w-full flex flex-col items-center justify-center text-[#1e1e1e]`}>
      <Image src={image404} width={350} height={"auto"} />
      <div className="text-center w-1/3 flex flex-col justify-center items-center">
        <h1 className="text-5xl font-bold text-[#1E1E1E] mt-6">Page Not Found</h1>
        <p className="my-6 text-base w-3/5 text-primaryDark">The page you were looking for was not found.</p>
        <Link
          href="/"
          className="bg-primary px-4 py-2 rounded-full font-semibold text-base text-[#ffffff] transition-all duration-100 ease-in-out hover:bg-blue-700 hover:scale-105"
        >
          Go Home
        </Link>
      </div>
    </div>
  );
}
