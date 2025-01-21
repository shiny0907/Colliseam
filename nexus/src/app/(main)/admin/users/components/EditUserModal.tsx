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
  Select,
  SelectItem,
} from "@nextui-org/react";
import { createClient } from "@/utils/supabase/client";

interface EditUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  user: {
    id: string;
    email: string;
    full_name: string;
    role_id: string;
    status: string;
  } | null;
  roles: { id: string; name: string }[];
}

export function EditUserModal({
  isOpen,
  onClose,
  onSave,
  user,
  roles,
}: EditUserModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    full_name: "",
    role_id: "",
    password: "",
  });

  useEffect(() => {
    if (user) {
      setFormData({
        email: user.email,
        full_name: user.full_name,
        role_id: user.role_id,
        password: "",
      });
    } else {
      setFormData({
        email: "",
        full_name: "",
        role_id: "user", // Default role
        password: "",
      });
    }
  }, [user]);

  const supabase = createClient();

  async function handleSubmit() {
    try {
      setIsLoading(true);

      if (user) {
        // Update existing user
        const { error: userError } = await supabase
          .from("users")
          .update({
            role_id: formData.role_id,
          })
          .eq("id", user.id);

        if (userError) throw userError;

        const { error: profileError } = await supabase
          .from("profiles")
          .update({
            full_name: formData.full_name,
            email: formData.email,
          })
          .eq("id", user.id);

        if (profileError) throw profileError;
      } else {
        // Create new user
        const { data: authData, error: authError } = await supabase.auth.signUp({
          email: formData.email,
          password: formData.password,
        });

        if (authError) throw authError;

        if (authData.user) {
          const { error: userError } = await supabase.from("users").insert({
            id: authData.user.id,
            role_id: formData.role_id,
          });

          if (userError) throw userError;

          const { error: profileError } = await supabase.from("profiles").insert({
            id: authData.user.id,
            full_name: formData.full_name,
            email: formData.email,
          });

          if (profileError) throw profileError;
        }
      }

      onSave();
    } catch (error) {
      console.error("Error saving user:", error);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="2xl">
      <ModalContent>
        <ModalHeader>
          <h2 className="text-xl font-bold text-white">
            {user ? "Edit User" : "Add User"}
          </h2>
        </ModalHeader>
        <ModalBody>
          <div className="space-y-4">
            <Input
              label="Email"
              value={formData.email}
              onValueChange={(value) =>
                setFormData((prev) => ({ ...prev, email: value }))
              }
              isDisabled={!!user}
            />

            <Input
              label="Full Name"
              value={formData.full_name}
              onValueChange={(value) =>
                setFormData((prev) => ({ ...prev, full_name: value }))
              }
            />

            {!user && (
              <Input
                label="Password"
                type="password"
                value={formData.password}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, password: value }))
                }
              />
            )}

            <Select
              label="Role"
              selectedKeys={[formData.role_id]}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, role_id: e.target.value }))
              }
            >
              {roles.map((role) => (
                <SelectItem key={role.id} value={role.id}>
                  {role.name}
                </SelectItem>
              ))}
            </Select>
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
            isDisabled={
              !formData.email ||
              !formData.full_name ||
              (!user && !formData.password)
            }
          >
            {isLoading ? "Saving..." : "Save"}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
