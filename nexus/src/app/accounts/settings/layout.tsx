import { Metadata } from "next";
import SideNav from "@/app/accounts/settings/components/Sidenav";


export const metadata: Metadata = {
    title: "Nexus | Settings",
    description: "A home for developers, market for recruiters. Whether you're a beginner, or senior level developer, you can find your place here at Nexus.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
    
      {/* <Navbar/> */}
      <div className=" h-full md:flex md:flex-row md:space-x-72 overflow-x-hidden ">
        {/* <div className="flex flex-row md:flex-none"> */}
          <div className="hidden md:flex w-full md:w-max">
            <SideNav/>
          </div>

          {/* Mobile Navbar */}
          <div className="flex md:hidden md:flex-none md:w-64 ">
            <SideNav/>
          </div>

          <div className="md:overflow-y-hidden md:pt-4 md:py-12  md:mt-24 ">{children}</div>
        {/* </div> */}

        

      </div>
    
    </>
  );
}