"use client";

import { useState, useEffect } from "react";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Input,
  Textarea,
  Checkbox,
} from "@nextui-org/react";
import { createClient } from "@/utils/supabase/client";

interface EditRoleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  role: {
    id: string;
    name: string;
    description: string | null;
    permissions: string[];
  } | null;
  defaultPermissions: string[];
}

export function EditRoleModal({
  isOpen,
  onClose,
  onSave,
  role,
  defaultPermissions,
}: EditRoleModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    id: "",
    name: "",
    description: "",
    permissions: [] as string[],
  });

  useEffect(() => {
    if (role) {
      setFormData({
        id: role.id,
        name: role.name,
        description: role.description ?? "",
        permissions: role.permissions,
      });
    } else {
      setFormData({
        id: "",
        name: "",
        description: "",
        permissions: ["read:content"],
      });
    }
  }, [role]);

  const supabase = createClient();

  async function handleSubmit() {
    try {
      setIsLoading(true);

      if (role) {
        // Update existing role
        const { error } = await supabase
          .from("roles")
          .update({
            name: formData.name,
            description: formData.description,
            permissions: formData.permissions,
          })
          .eq("id", role.id);

        if (error) throw error;
      } else {
        // Create new role
        const { error } = await supabase.from("roles").insert({
          id: formData.id,
          name: formData.name,
          description: formData.description,
          permissions: formData.permissions,
        });

        if (error) throw error;
      }

      onSave();
    } catch (error) {
      console.error("Error saving role:", error);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="2xl"
      classNames={{
        base: "bg-black",
        header: "border-b border-blackLighter",
        body: "py-6",
        footer: "border-t border-blackLighter",
      }}
    >
      <ModalContent>
        <ModalHeader>
          <h2 className="text-xl font-bold text-white">
            {role ? "Edit Role" : "Add Role"}
          </h2>
        </ModalHeader>
        <ModalBody>
          <div className="space-y-4">
            <Input
              label="Role ID"
              value={formData.id}
              onValueChange={(value) =>
                setFormData((prev) => ({ ...prev, id: value }))
              }
              isDisabled={!!role}
              classNames={{
                input: "bg-blackLight text-white",
                inputWrapper: "border-blackLighter bg-blackLight",
              }}
            />

            <Input
              label="Name"
              value={formData.name}
              onValueChange={(value) =>
                setFormData((prev) => ({ ...prev, name: value }))
              }
              classNames={{
                input: "bg-blackLight text-white",
                inputWrapper: "border-blackLighter bg-blackLight",
              }}
            />

            <Textarea
              label="Description"
              value={formData.description}
              onValueChange={(value) =>
                setFormData((prev) => ({ ...prev, description: value }))
              }
              className="border-blackLighter bg-blackLight text-white"
            />

            <div>
              <label className="mb-2 block text-sm font-medium text-white">
                Permissions
              </label>
              <div className="space-y-2">
                {defaultPermissions.map((permission) => (
                  <Checkbox
                    key={permission}
                    isSelected={formData.permissions.includes(permission)}
                    onValueChange={(isSelected) => {
                      setFormData((prev) => ({
                        ...prev,
                        permissions: isSelected
                          ? [...prev.permissions, permission]
                          : prev.permissions.filter((p) => p !== permission),
                      }));
                    }}
                  >
                    {permission}
                  </Checkbox>
                ))}
              </div>
            </div>
          </div>
        </ModalBody>
        <ModalFooter>
          <Button variant="ghost" onPress={onClose}>
            Cancel
          </Button>
          <Button
            color="primary"
            onPress={handleSubmit}
            isLoading={isLoading}
            isDisabled={!formData.id || !formData.name}
          >
            {isLoading ? "Saving..." : "Save"}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
