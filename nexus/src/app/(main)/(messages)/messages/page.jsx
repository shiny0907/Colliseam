'use client'
import { Modal, ModalContent, useDisclosure } from "@nextui-org/react";
import FindUsersModal from '../messages/components/findUsersModal'

export default function Messages() {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  return (
  <>
    <div className="h-full">
      <div className="p-5 w-full h-full flex flex-col items-center justify-center">
        {/* <div className="text-white"> */}
          {/* <h1 className="text-2xl font-bold">Your Messages</h1> */}
          <div className=" text-white flex flex-col items-center">
            <h1 className="font-bold text-3xl">Your Messages</h1>
            <p className="text-lg font-semibold text-white/75">Start a conversation with someone!</p>
            <button onClick={onOpen} className=" bg-primary font-bold text-sm px-4 py-2 mt-5 rounded-full hover:bg-primaryHover">Message</button>
          </div>
        {/* </div> */}
      </div>
    </div>
    <Modal isOpen={isOpen} onOpenChange={onOpenChange} backdrop="opaque" size="xs" hideCloseButton scrollBehavior="inside">
        <ModalContent>{(onClose) => 
            <FindUsersModal />
            }
        </ModalContent>
    </Modal>
  </>
  );
}
