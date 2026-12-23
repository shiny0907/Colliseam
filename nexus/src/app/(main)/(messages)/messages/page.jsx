"use client";
import { Modal, ModalContent, useDisclosure } from "@heroui/react";
import { MessagesSquare, SquarePen } from "lucide-react";
import FindUsersModal from "../messages/components/findUsersModal";

// Shown beside the list on tablets and up. On phones the list fills the screen instead.
export default function Messages() {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  return (
    <>
      <div className="hidden h-full flex-col items-center justify-center p-6 text-center text-white md:flex">
        <span className="mb-5 flex size-16 items-center justify-center rounded-full bg-blackLight text-white/70">
          <MessagesSquare className="size-7" strokeWidth={1.75} />
        </span>
        <h1 className="ds-h1">Your messages</h1>
        <p className="mt-2 max-w-sm text-white/60">Pick a chat on the left, or start a conversation with someone new.</p>
        <button onClick={onOpen} className="ds-btn ds-btn-primary mt-6">
          <SquarePen className="size-4" strokeWidth={2} />
          New message
        </button>
      </div>
      <Modal isOpen={isOpen} onOpenChange={onOpenChange} backdrop="opaque" size="md" hideCloseButton placement="center">
        <ModalContent className="ds-dialog">{(onClose) => <FindUsersModal onClose={onClose} />}</ModalContent>
      </Modal>
    </>
  );
}
