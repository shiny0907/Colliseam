"use client";

import { useState, useEffect } from "react";
import {
  Table,
  TableHeader,
  TableBody,
  TableColumn,
  TableRow,
  TableCell,
  Button,
  Chip,
} from "@nextui-org/react";
import { Plus, Edit2, Trash2 } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { EditRoleModal } from "./EditRoleModal";
import { DeleteRoleModal } from "./DeleteRoleModal";

interface Role {
  id: string;
  name: string;
  description: string | null;
  permissions: string[];
  user_count: number;
}

export default function RolesClient() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const supabase = createClient();

  useEffect(() => {
    fetchRoles();
  }, []);

  async function fetchRoles() {
    const { data, error } = await supabase
      .from("roles")
      .select(`
        *,
        user_count:users(count)
      `);

    if (data && !error) {
      setRoles(
        data.map((role) => ({
          ...role,
          permissions: role.permissions as string[],
          user_count: role.user_count[0]?.count || 0,
        }))
      );
    }
  }

  const defaultPermissions = [
    "read:content",
    "write:content",
    "delete:content",
    "manage:users",
    "manage:roles",
    "manage:settings",
    "view:analytics",
  ];

  return (
    <div className="container mx-auto p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Roles & Permissions</h1>
          <p className="text-gray-400">Manage user roles and their permissions</p>
        </div>
        <Button
          onPress={() => {
            setSelectedRole(null);
            setIsEditModalOpen(true);
          }}
          className="bg-primary text-white"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Role
        </Button>
      </div>

      <Table
        aria-label="Roles table"
        classNames={{
          wrapper: "bg-black",
          th: "bg-blackLight text-white",
          td: "text-white",
        }}
      >
        <TableHeader>
          <TableColumn>ROLE</TableColumn>
          <TableColumn>DESCRIPTION</TableColumn>
          <TableColumn>PERMISSIONS</TableColumn>
          <TableColumn>USERS</TableColumn>
          <TableColumn width={100}>ACTIONS</TableColumn>
        </TableHeader>
        <TableBody emptyContent="No roles found">
          {roles.map((role) => (
            <TableRow key={role.id}>
              <TableCell>
                <div className="font-medium">{role.name}</div>
                <div className="text-sm text-gray-400">{role.id}</div>
              </TableCell>
              <TableCell>{role.description}</TableCell>
              <TableCell>
                <div className="flex flex-wrap gap-1">
                  {role.permissions.map((permission) => (
                    <Chip
                      key={permission}
                      size="sm"
                      variant="flat"
                      className="bg-blackLight"
                    >
                      {permission}
                    </Chip>
                  ))}
                </div>
              </TableCell>
              <TableCell>{role.user_count}</TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Button
                    isIconOnly
                    size="sm"
                    variant="light"
                    onPress={() => {
                      setSelectedRole(role);
                      setIsEditModalOpen(true);
                    }}
                  >
                    <Edit2 className="h-4 w-4" />
                  </Button>
                  {role.id !== "admin" && role.id !== "user" && (
                    <Button
                      isIconOnly
                      size="sm"
                      variant="light"
                      className="text-danger"
                      onPress={() => {
                        setSelectedRole(role);
                        setIsDeleteModalOpen(true);
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <EditRoleModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        role={selectedRole}
        defaultPermissions={defaultPermissions}
        onSave={() => {
          setIsEditModalOpen(false);
          fetchRoles();
        }}
      />

      {selectedRole && (
        <DeleteRoleModal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          role={selectedRole}
          onConfirm={async () => {
            const { error } = await supabase
              .from("roles")
              .delete()
              .eq("id", selectedRole.id);

            if (!error) {
              setIsDeleteModalOpen(false);
              fetchRoles();
            }
          }}
        />
      )}
    </div>
  );
}
