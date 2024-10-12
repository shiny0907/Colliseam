"use client";
import { usePathname } from "next/navigation";
import RegularMessages from './regularMessages'; // Adjust the path as necessary
import ProjectMessages from './projectMessages'
// Icons

export default function ActiveMessages() {
  let pathname = usePathname();
  console.log("Pathname: " + pathname);
  let isProjectPath = pathname.split("/")[2] === "p";
  console.log("Is project path: " + isProjectPath);

  return (
    <>
      {!isProjectPath && 
        <RegularMessages/>
      }
      {isProjectPath && 
        <ProjectMessages/>
      }

      
    </>
  );
}
