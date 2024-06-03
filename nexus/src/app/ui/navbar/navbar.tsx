'use client'
import DNavbar from './daisy-navbar'
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";


export default function Navbar() {
    const [visible, setVisible] = useState(true);
    const pathname = usePathname();
    const restrictNavbar = ["/accounts/login", "/accounts/signup"];

    useEffect(() => {
        if (restrictNavbar.includes(pathname)) {
          setVisible(false);
        } else {
          setVisible(true);
        }
      }, [pathname]); // depend on pathname instead of visible

    
    return (
        <>
            {visible && (<DNavbar />)}
        </>
    )
}