"use client";

import { useState } from "react";
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button } from "@nextui-org/react";
import { ChannelCategory } from "@/lib/config/channelTypes";

interface DeleteCategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  category: ChannelCategory;
}

export function DeleteCategoryModal({
  isOpen,
  onClose,
  onConfirm,
  category,
}: DeleteCategoryModalProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleDelete = async () => {
    try {
      setIsLoading(true);
      await onConfirm();
    } catch (error) {
      console.error("Error deleting category:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="md"
      classNames={{
        base: "bg-black rounded-3xl",
        header: "border-b border-blackLighter",
        body: "py-6",
        footer: "border-t border-blackLighter",
      }}
    >
      <ModalContent>
        <ModalHeader>
          <h2 className="text-xl font-bold text-white">Delete Category</h2>
        </ModalHeader>
        <ModalBody>
          <p className="text-white">
            Are you sure you want to delete the category <strong>{category.name}</strong>? This action
            cannot be undone.
          </p>
          <p className="mt-2 text-sm text-gray-400">
            This will remove {category.types.length} channel type
            {category.types.length === 1 ? "" : "s"}.
          </p>
        </ModalBody>
        <ModalFooter>
          <Button variant="ghost" onClick={onClose} className="border-blackLighter text-white">
            Cancel
          </Button>
          <Button
            onClick={handleDelete}
            disabled={isLoading}
            className="bg-red-500 text-white hover:bg-red-600"
          >
            {isLoading ? "Deleting..." : "Delete"}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
