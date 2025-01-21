"use client";

import { useState, useEffect } from "react";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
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
      placement="center"
      backdrop="blur"
    >
      <ModalContent className="rounded-3xl border border-blackLighter bg-black text-white">
        <ModalHeader className="flex flex-col gap-1">
          <h1 className="font-head text-3xl font-bold text-white">
            {role ? "Edit Role" : "Create Role"}
          </h1>
        </ModalHeader>
        <ModalBody className="py-4">
          <div className="flex flex-col gap-4">
            {!role && (
              <div className="group relative">
                <input
                  placeholder="Role ID"
                  type="text"
                  value={formData.id}
                  onChange={(e) => setFormData((prev) => ({ ...prev, id: e.target.value }))}
                  required
                  className="w-full rounded-full border border-blackLight bg-blackLight px-5 py-2.5 outline-none duration-300 placeholder:text-white/50 focus:border-white/50"
                />
              </div>
            )}
            
            <div className="group relative">
              <input
                placeholder="Role Name"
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

            <div className="space-y-2">
              <p className="text-sm font-medium text-white/90">Permissions</p>
              <div className="space-y-2">
                {defaultPermissions.map((permission) => (
                  <div key={permission} className="flex items-center gap-2">
                    <Checkbox
                      isSelected={formData.permissions.includes(permission)}
                      onValueChange={(checked) =>
                        setFormData((prev) => ({
                          ...prev,
                          permissions: checked
                            ? [...prev.permissions, permission]
                            : prev.permissions.filter((p) => p !== permission),
                        }))
                      }
                    >
                      {permission}
                    </Checkbox>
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
            {role ? "Save Changes" : "Create Role"}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
