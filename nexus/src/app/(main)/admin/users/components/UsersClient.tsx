"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Input,
  Button,
  DropdownTrigger,
  Dropdown,
  DropdownMenu,
  DropdownItem,
  Chip,
  Pagination,
  Selection,
  User,
} from "@heroui/react";
import { Search, MoreVertical, UserPlus, ChevronDown } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { EditUserModal } from "./EditUserModal";

const supabase = createClient();

interface UserData {
  id: string;
  email: string;
  full_name: string;
  username: string;
  avatar_url: string;
  role_id: string;
  status: string;
  last_active: string | null;
  created_at: string;
}

const statusColorMap: Record<string, "success" | "warning" | "danger"> = {
  active: "success",
  suspended: "warning",
  banned: "danger",
};

export default function UsersClient() {
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalUsers, setTotalUsers] = useState(0);
  const [users, setUsers] = useState<UserData[]>([]);
  const [selectedUser, setSelectedUser] = useState<UserData | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [roles, setRoles] = useState<{ id: string; name: string }[]>([]);

  async function fetchRoles() {
    const { data, error } = await supabase.from("roles").select("id, name");
    if (data && !error) {
      setRoles(data);
    }
  }

  // Memoize fetchUsers to prevent infinite loops
  const memoizedFetchUsers = useCallback(async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        rowsPerPage: rowsPerPage.toString(),
        search: searchQuery,
      });

      const response = await fetch(`/api/admin/users?${params}`);
      const data = await response.json();
      setUsers(data.users);
      setTotalUsers(data.count);
    } catch (error) {
      console.error("Error in fetchUsers:", error);
    } finally {
      setIsLoading(false);
    }
  }, [page, rowsPerPage, searchQuery]);

  useEffect(() => {
    console.log("Users", users);
  }, [users]);

  useEffect(() => {
    const initializeComponent = async () => {
      try {
        // Validate admin access through API endpoint
        const response = await fetch("/api/admin/validate");
        if (!response.ok) {
          throw new Error("Unauthorized access");
        }

        await fetchRoles();
        await memoizedFetchUsers();
      } catch (error) {
        console.error("Access denied:", error);
        // Handle unauthorized access (e.g., redirect to error page)
      } finally {
        setIsLoading(false);
      }
    };

    initializeComponent();
  }, []);

  useEffect(() => {
    memoizedFetchUsers();
  }, [memoizedFetchUsers]);

  const onRowsPerPageChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    setRowsPerPage(Number(e.target.value));
    setPage(1);
  }, []);

  const onSearchChange = useCallback((value?: string) => {
    setSearchQuery(value || "");
    setPage(1);
  }, []);

  const handlePreviousPage = () => {
    if (page > 1) setPage(page - 1);
  };

  const handleNextPage = () => {
    if (page < Math.ceil(totalUsers / rowsPerPage)) setPage(page + 1);
  };

  async function updateUserStatus(userId: string, status: string) {
    const { error } = await supabase.from("users").update({ status }).eq("id", userId);

    if (!error) {
      memoizedFetchUsers();
    }
  }

  return (
    <div className="mx-auto w-full flex-1 p-6">
      <div className="mb-6 flex w-full items-center justify-between">
        <h1 className="text-2xl font-bold text-white">User Management</h1>
        <p className="text-gray-400">Manage users and their roles</p>
        <Button
          onPress={() => {
            setSelectedUser(null);
            setIsEditModalOpen(true);
          }}
          className="bg-primary text-white"
        >
          <UserPlus className="mr-2 h-4 w-4" />
          Add User
        </Button>
      </div>

      <div className="mb-4 flex items-end justify-between gap-3">
        <Input
          isClearable
          className="w-full rounded-full bg-blackLight text-white"
          placeholder="Search by email, name, role..."
          startContent={<Search className="text-default-300" />}
          value={searchQuery}
          onValueChange={onSearchChange}
        />
        <div className="flex gap-3">
          <Dropdown className="rounded-3xl border-blackLight bg-blackLight text-white">
            <DropdownTrigger className="hidden sm:flex">
              <Button endContent={<ChevronDown className="text-small" />} variant="flat" className="text-white">
                Rows per page: {rowsPerPage}
              </Button>
            </DropdownTrigger>
            <DropdownMenu
              disallowEmptySelection
              aria-label="Table Density"
              selectedKeys={new Set([rowsPerPage.toString()])}
              selectionMode="single"
              onSelectionChange={(keys) => setRowsPerPage(Number(Array.from(keys)[0]))}
              className="text-white"
            >
              <DropdownItem key="5" className="rounded-3xl hover:bg-blackLighter">
                5
              </DropdownItem>
              <DropdownItem key="10" className="rounded-3xl hover:bg-blackLighter">
                10
              </DropdownItem>
              <DropdownItem key="15" className="rounded-3xl hover:bg-blackLighter">
                15
              </DropdownItem>
              <DropdownItem key="20" className="rounded-3xl hover:bg-blackLighter">
                20
              </DropdownItem>
              <DropdownItem key="30" className="rounded-3xl hover:bg-blackLighter">
                30
              </DropdownItem>
            </DropdownMenu>
          </Dropdown>
        </div>
      </div>

      <Table
        aria-label="Users table"
        bottomContent={
          <div className="flex w-full items-center justify-center gap-4 py-2">
            <Button
              size="sm"
              variant="flat"
              onPress={handlePreviousPage}
              disabled={page === 1}
              className="bg-blackLight text-white hover:bg-blackLighter disabled:opacity-50"
            >
              Previous
            </Button>
            <span className="text-small text-white">
              Page {page} of {Math.ceil(totalUsers / rowsPerPage)}
            </span>
            <Button
              size="sm"
              variant="flat"
              onPress={handleNextPage}
              disabled={page >= Math.ceil(totalUsers / rowsPerPage)}
              className="bg-blackLight text-white hover:bg-blackLighter disabled:opacity-50"
            >
              Next
            </Button>
          </div>
        }
        classNames={{
          wrapper: "bg-black",
          th: "bg-blackLight text-white",
          td: "text-white",
        }}
        // isLoading={isLoading}
      >
        <TableHeader>
          <TableColumn>EMAIL</TableColumn>
          <TableColumn>USERNAME</TableColumn>
          <TableColumn>ROLE</TableColumn>
          <TableColumn>STATUS</TableColumn>
          <TableColumn>CREATED AT</TableColumn>
          <TableColumn>LAST ACTIVE</TableColumn>
          <TableColumn width={65}>ACTIONS</TableColumn>
        </TableHeader>
        <TableBody emptyContent={<p className="text-white">No users found</p>} className="text-white">
          {users.map((user) => (
            <TableRow key={user.id}>
              <TableCell>
                <div className="flex flex-col">
                  <span>{user.email}</span>
                  <span className="text-sm text-white/50">{user.username}</span>
                </div>
              </TableCell>
              <TableCell>{user.username}</TableCell>
              <TableCell>{roles.find((role) => role.id === user.role_id)?.name || "N/A"}</TableCell>
              <TableCell>
                <Chip className="capitalize" color={statusColorMap[user.status]} size="sm" variant="flat">
                  {user.status}
                </Chip>
              </TableCell>
              <TableCell>{new Date(user.created_at!).toLocaleDateString()}</TableCell>
              <TableCell>{new Date(user.last_active!).toLocaleDateString()}</TableCell>
              <TableCell>
                <Dropdown>
                  <DropdownTrigger>
                    <Button isIconOnly size="sm" variant="light" className="text-white">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownTrigger>
                  <DropdownMenu aria-label="User actions" className="min-w-[140px] rounded-3xl border border-blackLighter bg-blackLight text-white">
                    {/* @ts-expect-error */}
                    <DropdownItem
                      onPress={() => {
                        setSelectedUser(user);
                        setIsEditModalOpen(true);
                      }}
                    >
                      Edit
                    </DropdownItem>
                    {user.status === "active" ? (
                      // @ts-expect-error
                      <DropdownItem className="text-warning" onPress={() => updateUserStatus(user.id, "suspended")}>
                        Suspend
                      </DropdownItem>
                    ) : (
                      // @ts-expect-error
                      <DropdownItem className="text-success" onPress={() => updateUserStatus(user.id, "active")}>
                        Activate
                      </DropdownItem>
                    )}
                    {/* @ts-expect-error */}
                    <DropdownItem className="text-danger" onPress={() => updateUserStatus(user.id, "banned")}>
                      Ban
                    </DropdownItem>
                  </DropdownMenu>
                </Dropdown>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <EditUserModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        user={selectedUser}
        roles={roles}
        onSave={() => {
          setIsEditModalOpen(false);
          memoizedFetchUsers();
        }}
      />
    </div>
  );
}
