"use client";

import { useState } from "react";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
} from "@nextui-org/react";

interface DeleteRoleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  role: {
    id: string;
    name: string;
    user_count: number;
  };
}

export function DeleteRoleModal({
  isOpen,
  onClose,
  onConfirm,
  role,
}: DeleteRoleModalProps) {
  const [isLoading, setIsLoading] = useState(false);

  async function handleDelete() {
    try {
      setIsLoading(true);
      await onConfirm();
    } catch (error) {
      console.error("Error deleting role:", error);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="md"
      classNames={{
        base: "bg-black",
        header: "border-b border-blackLighter",
        body: "py-6",
        footer: "border-t border-blackLighter",
      }}
    >
      <ModalContent>
        <ModalHeader>
          <h2 className="text-xl font-bold text-white">Delete Role</h2>
        </ModalHeader>
        <ModalBody>
          <p className="text-white">
            Are you sure you want to delete the role <strong>{role.name}</strong>?
            This action cannot be undone.
          </p>
          {role.user_count > 0 && (
            <p className="mt-2 text-sm text-danger">
              Warning: {role.user_count} user
              {role.user_count === 1 ? " is" : "s are"} currently assigned to this
              role. They will be automatically assigned to the default user role.
            </p>
          )}
        </ModalBody>
        <ModalFooter>
          <Button variant="ghost" onPress={onClose}>
            Cancel
          </Button>
          <Button
            color="danger"
            onPress={handleDelete}
            isLoading={isLoading}
          >
            {isLoading ? "Deleting..." : "Delete"}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
