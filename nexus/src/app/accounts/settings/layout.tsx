import { Metadata } from "next";
import SideNav from "@/app/accounts/settings/components/Sidenav";
// import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
// import { cookies } from 'next/headers'



export const metadata: Metadata = {
    title: "Nexus | Settings",
    description: "A home for developers, market for recruiters. Whether you're a beginner, or senior level developer, you can find your place here at Nexus.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  // const cookieStore = cookies();
  // const supabase = createRouteHandlerClient({
  //     cookies: () => cookieStore
  // });
  // const { data: { session }, error } = await supabase.auth.getSession();
    


  // if(!session) {
  //   return (
  //     <div className="flex justify-center items-center min-h-screen">
  //       <div className="flex flex-col space-y-2 justify-center">
  //         <h1 className="text-4xl font-bold ">You're already <span className="underline">logged in</span>.</h1>
  //         <div className="flex flex-row justify-center space-x-4">
  //           <button className=" p-2 text-xl font-semibold text-white bg-gray-400 border-2 rounded-xl transition duration-100 hover:scale-95">Go Home</button>
  //           <button className=" p-2 text-xl font-semibold text-white bg-neutral-400 border-2 rounded-xl transition duration-100 hover:scale-95">Visit Courses</button>
  //         </div>
  //           <button className=" p-2 text-xl font-semibold text-white bg-red-500 rounded-xl transition duration-100 hover:scale-105">
  //               Sign In
  //           </button>
  //       </div>
  //     </div>
  //   )
  // }
  return (
    <>
    
      {/* <Navbar/> */}
      <div className=" min-h-screen md:flex md:flex-row md:space-x-72 overflow-x-hidden ">
        {/* <div className="flex flex-row md:flex-none"> */}
          <div className="hidden md:flex w-full md:w-max">
            <SideNav/>
          </div>

          {/* Mobile Navbar */}
          <div className="flex md:hidden md:flex-none md:w-64 ">
            <SideNav/>
          </div>

          <div className="md:overflow-y-hidden md:pt-4 md:py-12  md:mt-20 ">{children}</div>
        {/* </div> */}

        

      </div>
    
    </>
  );
}