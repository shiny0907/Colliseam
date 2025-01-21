"use client";

import { useState, useEffect } from "react";
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button, Input } from "@nextui-org/react";
import { Textarea } from "@/components/ui/textarea";
import { Plus, X } from "lucide-react";
import { ChannelCategory } from "@/lib/config/channelTypes";
import * as Icons from "lucide-react";

interface EditCategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (category: ChannelCategory) => Promise<void>;
  initialData?: ChannelCategory;
}

export function EditCategoryModal({ isOpen, onClose, onSave, initialData }: EditCategoryModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<ChannelCategory>({
    id: "",
    name: "",
    description: "",
    types: [],
  });

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    } else {
      setFormData({
        id: crypto.randomUUID(),
        name: "",
        description: "",
        types: [],
      });
    }
  }, [initialData]);

  const handleAddType = () => {
    setFormData((prev) => ({
      ...prev,
      types: [
        ...prev.types,
        {
          type: "",
          icon: Icons.MessageSquare,
          description: "",
        },
      ],
    }));
  };

  const handleRemoveType = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      types: prev.types.filter((_, i) => i !== index),
    }));
  };

  const handleTypeChange = (index: number, field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      types: prev.types.map((type, i) => (i === index ? { ...type, [field]: value } : type)),
    }));
  };

  const handleSubmit = async () => {
    try {
      setIsLoading(true);
      await onSave(formData);
    } catch (error) {
      console.error("Error saving category:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      placement="center"
      backdrop="blur"
      size="3xl"
      scrollBehavior="inside"
    >
      <ModalContent className="rounded-3xl border border-blackLighter bg-black text-white">
        <ModalHeader className="flex flex-col gap-1">
          <h1 className="font-head text-3xl font-bold text-white">
            {initialData ? "Edit Category" : "Create Category"}
          </h1>
        </ModalHeader>
        <ModalBody className="py-4">
          <div className="flex flex-col gap-4">
            <div className="group relative">
              <input
                placeholder="Category ID"
                type="text"
                value={formData.id}
                onChange={(e) => setFormData((prev) => ({ ...prev, id: e.target.value }))}
                required
                disabled={!!initialData}
                className="w-full rounded-full border border-blackLight bg-blackLight px-5 py-2.5 outline-none duration-300 placeholder:text-white/50 focus:border-white/50 disabled:opacity-50"
              />
            </div>

            <div className="group relative">
              <input
                placeholder="Category Name"
                type="text"
                value={formData.name}
                onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                required
                className="w-full rounded-full border border-blackLight bg-blackLight px-5 py-2.5 outline-none duration-300 placeholder:text-white/50 focus:border-white/50"
              />
            </div>

            <div className="group relative">
              <textarea
                placeholder="Description"
                value={formData.description}
                onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                rows={3}
                className="w-full rounded-2xl border border-blackLight bg-blackLight px-5 py-2.5 outline-none duration-300 placeholder:text-white/50 focus:border-white/50"
              />
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-white/90">Channel Types</p>
                <Button
                  color="primary"
                  size="sm"
                  onPress={handleAddType}
                  className="rounded-full"
                  startContent={<Plus className="size-4" />}
                >
                  Add Type
                </Button>
              </div>

              <div className="space-y-4">
                {formData.types.map((type, index) => (
                  <div key={index} className="relative space-y-2 rounded-2xl border border-blackLight bg-blackLight p-4">
                    <Button
                      isIconOnly
                      color="danger"
                      variant="light"
                      size="sm"
                      onPress={() => handleRemoveType(index)}
                      className="absolute right-2 top-2 rounded-full"
                    >
                      <X className="size-4" />
                    </Button>

                    <div className="group relative">
                      <input
                        placeholder="Type Name"
                        type="text"
                        value={type.type}
                        onChange={(e) => handleTypeChange(index, "type", e.target.value)}
                        required
                        className="w-full rounded-full border border-blackLight/50 bg-black px-5 py-2.5 outline-none duration-300 placeholder:text-white/50 focus:border-white/50"
                      />
                    </div>

                    <div className="group relative">
                      <textarea
                        placeholder="Type Description"
                        value={type.description}
                        onChange={(e) => handleTypeChange(index, "description", e.target.value)}
                        rows={2}
                        className="w-full rounded-2xl border border-blackLight/50 bg-black px-5 py-2.5 outline-none duration-300 placeholder:text-white/50 focus:border-white/50"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </ModalBody>
        <ModalFooter className="border-t border-blackLighter">
          <Button
            color="danger"
            variant="light"
            onPress={onClose}
            className="rounded-full"
          >
            Cancel
          </Button>
          <Button
            color="primary"
            onPress={handleSubmit}
            isLoading={isLoading}
            className="rounded-full"
          >
            {initialData ? "Save Changes" : "Create Category"}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
