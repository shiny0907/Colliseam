"use client";
import { toast } from "sonner";
import { ChatMessage, useMessage } from "@/lib/store/messages";
import { createClient } from "@/utils/supabase/client";
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button, Input, useDisclosure } from "@nextui-org/react";
import { FaPencil } from "react-icons/fa6";
import { useRef } from "react";

import Image from "next/image";
import React from "react";

interface AlertProps {
  isOpen: boolean;
  onOpen: () => void;
  onOpenChange: () => void;
}

export function DeleteAlert({ isOpen, onOpen, onOpenChange }: AlertProps) {
  const { actionMessage, optimisticDeleteMessage } = useMessage((state) => state);

  const handleDeleteMessage = async () => {
    if (!actionMessage?.id) return;
    
    const supabase = createClient();
    // Do optimistic update first
    optimisticDeleteMessage(actionMessage.id);
    
    const { error } = await supabase.from("chat_messages").delete().eq("id", actionMessage.id);

    if (error) {
      console.error(error);
      toast.error("Failed to delete message");
    } else {
      toast.success("Message deleted successfully!");
    }
  };

  return (
    <>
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
                    src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${actionMessage?.profiles?.avatar_url}`}
                    alt={actionMessage?.profiles?.username + "prf"}
                    className="mt-3 size-10 rounded-full"
                  />{" "}
                  <div className="w-fulll flex flex-col">
                    <p className="-mt-3 mr-auto">{actionMessage?.profiles?.username}</p>
                    <div className={`w-full rounded-[1.25rem] bg-primary px-3 py-2`}>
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

export function EditAlert({ isOpen, onOpen, onOpenChange }: AlertProps) {
  const { actionMessage, optimisticEditMessage } = useMessage((state) => state);
  const { isOpen: isOpen2, onOpen: onOpen2, onOpenChange: onOpenChange2 } = useDisclosure();
  const inputRef = useRef() as React.MutableRefObject<HTMLInputElement>;

  const handleEditMessage = async () => {
    if (!actionMessage?.id) return;

    const content = inputRef.current.value.trim();
    if (!content) {
      onOpenChange();
      onOpenChange2();
      return;
    }

    const supabase = createClient();
    
    // Do optimistic update first
    optimisticEditMessage({
      ...actionMessage,
      content,
      is_edit: true,
    } as ChatMessage);
    
    const { error } = await supabase
      .from("chat_messages")
      .update({ content, is_edit: true })
      .eq("id", actionMessage.id);

    if (error) {
      console.error(error);
      toast.error("Failed to edit message");
      // Revert optimistic update on error
      optimisticEditMessage({
        ...actionMessage,
        content: actionMessage.content,
        is_edit: actionMessage.is_edit,
      } as ChatMessage);
    } else {
      onOpenChange();
      toast.success("Message edited successfully!");
    }
  };

  return (
    <>
      <Modal isOpen={isOpen} placement="top-center" onOpenChange={onOpenChange}>
        <ModalContent className="flex w-1/3 flex-col justify-center space-y-2 rounded-3xl border border-blackLighter bg-black p-6 text-white">
          {(onClose) => (
            <>
              <ModalHeader className="text-center">Edit Message</ModalHeader>
              <ModalBody className="text-center">
                <p className="-mt-6 mb-2">Edit your message:</p>
                <div className="bg-rounded-3xl flex items-center space-x-2">
                  <Image
                    width={40}
                    height={40}
                    src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${actionMessage?.profiles?.avatar_url}`}
                    alt={actionMessage?.profiles?.username + "prf"}
                    className="mt-3 size-10 rounded-full"
                  />
                  <div className="w-full flex flex-col">
                    <p className="-mt-3 mr-auto">{actionMessage?.profiles?.username}</p>
                    <Input
                      ref={inputRef}
                      defaultValue={actionMessage?.content}
                      className="w-full rounded-[1.25rem]"
                      variant="bordered"
                    />
                  </div>
                </div>
              </ModalBody>
              <ModalFooter className="-mt-2">
                <Button color="danger" className="rounded-2xl" variant="light" onPress={onClose}>
                  Cancel
                </Button>
                <Button color="primary" className="rounded-2xl" onClick={handleEditMessage}>
                  Save
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>

      <Modal isOpen={isOpen2} onOpenChange={onOpenChange2}>
        <ModalContent className="flex w-1/3 flex-col items-center justify-center space-y-2 rounded-3xl border border-blackLighter bg-black text-white">
          {(onClose) => (
            <>
              <ModalHeader className="text-center">Cannot Edit Message</ModalHeader>
              <ModalBody className="text-center">
                <p>Message content cannot be empty.</p>
              </ModalBody>
              <ModalFooter>
                <Button color="primary" className="rounded-2xl" onPress={onClose}>
                  OK
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </>
  );
}

const MessageActions = {
  DeleteAlert,
  EditAlert,
};

export default MessageActions;
