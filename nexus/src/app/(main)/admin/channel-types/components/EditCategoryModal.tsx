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
      size="3xl"
      scrollBehavior="inside"
      classNames={{
        base: "bg-black rounded-3xl",
        header: "border-b border-blackLighter",
        body: "py-6",
        footer: "border-t border-blackLighter",
      }}
    >
      <ModalContent>
        <ModalHeader>
          <h2 className="text-xl font-bold text-white">{initialData ? "Edit Category" : "Add Category"}</h2>
        </ModalHeader>
        <ModalBody>
          <div className="space-y-6">
            <div>
              <label className="mb-2 block text-sm font-medium text-white">Category ID</label>
              <Input
                value={formData.id}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, id: value }))}
                classNames={{
                  input: "bg-blackLight text-white",
                  inputWrapper: "border-blackLighter bg-blackLight"
                }}
                placeholder="Enter category ID"
                isDisabled={!!initialData}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-white">Name</label>
              <Input
                value={formData.name}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, name: value }))}
                classNames={{
                  input: "bg-blackLight text-white",
                  inputWrapper: "border-blackLighter bg-blackLight"
                }}
                placeholder="Enter category name"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-white">Description</label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                className="border-blackLighter bg-blackLight text-white"
                placeholder="Enter category description"
              />
            </div>

            <div>
              <div className="mb-4 flex items-center justify-between">
                <label className="text-sm font-medium text-white">Channel Types</label>
                <Button onClick={handleAddType} size="sm" className="bg-primary text-white hover:bg-primary/80">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Type
                </Button>
              </div>

              <div className="space-y-4">
                {formData.types.map((type, index) => (
                  <div key={index} className="flex items-start gap-4 rounded-lg border border-blackLighter bg-blackLight p-4">
                    <div className="flex-1 space-y-4">
                      <Input
                        value={type.type}
                        onValueChange={(value) => handleTypeChange(index, "type", value)}
                        classNames={{
                          input: "bg-blackLight text-white",
                          inputWrapper: "border-blackLighter bg-blackLight"
                        }}
                        placeholder="Type name"
                      />
                      <Input
                        value={type.description}
                        onValueChange={(value) => handleTypeChange(index, "description", value)}
                        classNames={{
                          input: "bg-blackLight text-white",
                          inputWrapper: "border-blackLighter bg-blackLight"
                        }}
                        placeholder="Type description"
                      />
                    </div>
                    <Button onClick={() => handleRemoveType(index)} size="sm" variant="ghost" className="text-red-500 hover:text-red-600">
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </ModalBody>
        <ModalFooter>
          <Button variant="ghost" onClick={onClose} className="border-blackLighter text-white">
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isLoading || !formData.name} className="bg-primary text-white hover:bg-primary/80">
            {isLoading ? "Saving..." : "Save"}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
