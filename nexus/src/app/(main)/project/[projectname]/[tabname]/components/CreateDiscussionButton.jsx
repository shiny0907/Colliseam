'use client'

import CreateDiscussion from "@/app/(main)/project/[projectname]/[tabname]/components/modals/CreateDiscussion";
import { Modal, ModalContent, useDisclosure } from "@nextui-org/react";

export default function CreateDiscussionButton({ prjName, category, chName }) {

    const { isOpen, onOpen, onOpenChange } = useDisclosure();

    console.log("Modal isOpen state:", isOpen);

    return (
        <>
            <button onClick={() => {
                console.log("Button clicked, opening modal");
                onOpen();
            }} className="rounded-full bg-primary px-4 py-2 font-semibold">
                Start New Discussion
            </button>
            <Modal isOpen={isOpen} onOpenChange={onOpenChange} backdrop="opaque" size="sm" hideCloseButton scrollBehavior="inside">
                <ModalContent>
                    {(onClose) => (
                        <CreateDiscussion projectName={prjName} category={category} chName={chName} onClose={onClose} />
                    )}
                </ModalContent>
            </Modal>
        </>
    );
}