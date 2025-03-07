"use client";

import { useState, useEffect } from "react";
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button, Select, SelectItem } from "@heroui/react";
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

export function EditUserModal({ isOpen, onClose, onSave, user, roles }: EditUserModalProps) {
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
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="2xl"
      placement="center"
      backdrop="blur"
      classNames={{
        base: "rounded-3xl border border-blackLighter bg-black",
        header: "border-b border-blackLighter",
        body: "py-4",
        footer: "border-t border-blackLighter",
        closeButton: "text-white hover:bg-white/5",
      }}
    >
      <ModalContent className="text-white">
        <ModalHeader>
          <h2 className="font-head text-3xl font-bold text-white">{user ? "Edit User" : "Add User"}</h2>
        </ModalHeader>
        <ModalBody>
          <div className="space-y-4">
            <div className="group relative mb-6">
              <input
                placeholder="Email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                disabled={!!user}
                required
                autoComplete="email"
                className="w-full rounded-full border border-blackLight bg-blackLight px-5 py-2.5 outline-none duration-300 placeholder:text-white/50 focus:border-white/50 disabled:opacity-50"
              />
            </div>

            <div className="group relative mb-6">
              <input
                placeholder="Full Name"
                type="text"
                value={formData.full_name}
                onChange={(e) => setFormData((prev) => ({ ...prev, full_name: e.target.value }))}
                required
                className="w-full rounded-full border border-blackLight bg-blackLight px-5 py-2.5 outline-none duration-300 placeholder:text-white/50 focus:border-white/50"
              />
            </div>

            {!user && (
              <div className="group relative mb-6">
                <input
                  placeholder="Password"
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData((prev) => ({ ...prev, password: e.target.value }))}
                  required
                  autoComplete="new-password"
                  className="w-full rounded-full border border-blackLight bg-blackLight px-5 py-2.5 outline-none duration-300 placeholder:text-white/50 focus:border-white/50"
                />
              </div>
            )}

            <Select
              // label="Role"
              placeholder="Role"
              value={formData.role_id}
              selectedKeys={[formData.role_id]}
              onChange={(e) => setFormData((prev) => ({ ...prev, role_id: e.target.value }))}
              classNames={{
                base: "w-full",
                trigger: "rounded-full border border-blackLight bg-blackLight px-5 py-2.5 text-white data-[hover=true]:bg-blackLight/90",
                value: "text-white",
                label: "text-white/90",
                popoverContent: "bg-black border border-blackLighter rounded-2xl",
                listbox: "bg-black text-white",
                listboxWrapper: "bg-black",
              }}
            >
              {roles.map((role) => (
                <SelectItem
                  key={role.id} // @ts-expect-error
                  value={role.id}
                  className="text-white data-[hover=true]:bg-blackLight data-[selected=true]:bg-blackLight/90"
                >
                  {role.name}
                </SelectItem>
              ))}
            </Select>
          </div>
        </ModalBody>
        <ModalFooter>
          <Button variant="ghost" onPress={onClose} className="rounded-full hover:bg-white/10">
            Cancel
          </Button>
          <Button
            color="primary"
            onPress={handleSubmit}
            isLoading={isLoading}
            isDisabled={!formData.email || !formData.full_name || (!user && !formData.password)}
            className="rounded-full bg-primary hover:bg-primaryHover disabled:opacity-50"
          >
            {isLoading ? "Saving..." : "Save"}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
