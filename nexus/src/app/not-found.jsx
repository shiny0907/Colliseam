import Image from "next/image";
import Link from "next/link";
import image404 from "../../public/images/error-404.webp";

export default function NotFound() {
  return (
    <div className="flex min-h-[100dvh] w-full flex-col items-center justify-center bg-black px-6 py-12 text-center">
      <Image src={image404} alt="A big blue 404 with a gear, a warning sign, a wrench and a sad face" width={320} priority className="h-auto w-56 sm:w-80" />
      <h1 className="ds-h1 mt-6">This page doesn&apos;t exist</h1>
      <p className="ds-meta mt-2 max-w-sm">The link may be old, or the page was moved or deleted.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link href="/home" className="ds-btn ds-btn-primary">
          Go home
        </Link>
        <Link href="/explore" className="ds-btn ds-btn-tertiary">
          Explore
        </Link>
      </div>
    </div>
  );
}
