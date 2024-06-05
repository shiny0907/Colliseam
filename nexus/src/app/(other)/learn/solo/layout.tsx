import { Metadata } from "next";
// import SideNav from "@/app/learn/solo/components/SideNav";
import Footer from "@/app/ui/components/Footer";
import styles from "@/app/learn/solo/styles.module.css";
import MdxLayout from "@/utils/mdx-components/solo-layout";

export const metadata: Metadata = {
  title: "Nexus | Learn",
  description:
    "A home for developers, market for recruiters. Whether you're a beginner, or senior level developer, you can find your place here at Nexus.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* <Navbar/> */}
      <div className="flex flex-col md:flex-row p-4" suppressHydrationWarning>
        <div className={` md:top-0 md:sticky w-full h-full overflow-y-auto flex-none md:w-64`}>
          {/* <SideNav /> */}
        </div>
        <div className="grow pr-2">
          <MdxLayout>{children}</MdxLayout>
        </div>
      </div>
      {/* <Footer></Footer> */}
    </>
  );
}
