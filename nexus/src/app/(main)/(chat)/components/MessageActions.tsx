"use client";
import { toast } from "sonner";
import { Imessage, useMessage } from "@/lib/store/messages";
import { createClient } from "@/utils/supabase/client";
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button, Input, useDisclosure } from "@nextui-org/react";
import { FaPencil } from "react-icons/fa6";
import { useRef } from "react";

import Image from "next/image";
import React from "react";
export function DeleteAlert({ isOpen, onOpen, onOpenChange }: any) {
  const { actionMessage, optimisticDeleteMessage } = useMessage((state) => state);

  const handleDeleteMessage = async () => {
    const supabase = createClient();
    // @ts-expect-error
    optimisticDeleteMessage(actionMessage?.id!);
    // @ts-expect-error
    const { error } = await supabase.from("messages").delete().eq("id", actionMessage?.id!);

    if (error) {
      console.error(error);
    } else {
      toast.success("Message deleted successfully!");
    }
  };

  return (
    <>
      {/* <Button onPress={onOpen}>Open Modal</Button> */}
      <Modal isOpen={isOpen} onOpenChange={onOpenChange}>
        <ModalContent className="flex w-1/3 flex-col items-center justify-center space-y-2 rounded-3xl border border-blackLighter bg-black text-white">
          {(onClose) => (
            <>
              <ModalHeader className="text-center">Delete Message</ModalHeader>
              <ModalBody className="text-center">
                <p className="-mt-6 mb-2">Are you sure you want to delete this message?</p>
                <div className="bg-rounded-3xl flex items-center space-x-2">
                  <Image
                    width={40}
                    height={40}
                    //@ts-expect-error
                    src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${actionMessage?.profiles?.avatar_url}`}
                    //@ts-expect-error
                    alt={actionMessage?.profiles?.username + "prf"}
                    className="mt-3 size-10 rounded-full"
                  />{" "}
                  <div className="w-fulll flex flex-col">
                    {/*@ts-expect-error*/}
                    <p className="-mt-3 mr-auto">{actionMessage?.profiles?.username}</p>
                    <div className={`w-full rounded-[1.25rem] bg-primary px-3 py-2`}>
                      {/*@ts-expect-error*/}
                      <p>{actionMessage?.content}</p>
                    </div>
                  </div>
                </div>
              </ModalBody>

              <ModalFooter className="-mt-2">
                <Button color="danger" className="rounded-2xl" variant="light" onPress={onClose}>
                  Cancel
                </Button>
                <Button color="primary" className="rounded-2xl" onClick={handleDeleteMessage} onPress={onClose}>
                  Delete
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </>
  );
}

export function EditAlert({ isOpen, onOpen, onOpenChange }: any) {
  const { actionMessage, optimisticEditMessage } = useMessage((state) => state);
  const { isOpen: isOpen2, onOpen: onOpen2, onOpenChange: onOpenChange2 } = useDisclosure();
  const inputRef = useRef() as React.MutableRefObject<HTMLInputElement>;
  const handleEditMessage = async () => {
    const supabase = createClient();

    const content = inputRef.current.value.trim();
    if (content) {
      optimisticEditMessage({
        ...actionMessage,
        content,
        is_edit: true,
      } as Imessage);
      const { error } = await supabase
        .from("messages")
        .update({ content, is_edit: true }) //@ts-expect-error
        .eq("id", actionMessage?.id!);

      if (error) {
        console.error(error);
      } else {
        onOpenChange();
        toast.success("Message editted successfully!");
      }
    } else {
      onOpenChange();
      onOpenChange2();
    }
  };

  return (
    <>
      <Modal isOpen={isOpen} placement="top-center" onOpenChange={onOpenChange}>
        <ModalContent className="flex w-1/3 flex-col justify-center space-y-2 rounded-3xl border border-blackLighter bg-black p-6 text-white">
          {(onClose) => (
            <>
              {/* <ModalHeader className="">Edit Message</ModalHeader> */}
              <ModalBody className="mr-auto flex flex-col space-y-2">
                <p className="">Edit message</p>
                <Input
                  ref={inputRef}
                  endContent={<FaPencil className="text-default-400 pointer-events-none flex flex-shrink-0 items-center text-xl" />}
                  placeholder="Edit your message"
                  //@ts-expect-error
                  defaultValue={actionMessage?.content}
                  variant="bordered"
                  className="-mt-4 flex rounded-2xl border border-blackLighter"
                />
              </ModalBody>
              <ModalFooter className="flex w-full items-center justify-center">
                <Button color="danger" variant="flat" onPress={onClose} className="rounded-2xl">
                  Cancel
                </Button>
                <Button color="primary" onClick={handleEditMessage} className="rounded-2xl">
                  Save Changes
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
      <DeleteAlert isOpen={isOpen2} onOpen={onOpen2} onOpenChange={onOpenChange2} />
    </>
  );
}
