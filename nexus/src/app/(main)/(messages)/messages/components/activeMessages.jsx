"use client";
import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import Search from "@/app/(main)/home/components/search";
import { button, Modal, ModalContent, useDisclosure } from "@nextui-org/react";
import FindUsersModal from "./findUsersModal";
import RegularMessages from './regularMessages'
// Icons
import MessagePlus from "../../../../../../public/icons/messages-square_plus.svg";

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

      
    </>
  );
}
