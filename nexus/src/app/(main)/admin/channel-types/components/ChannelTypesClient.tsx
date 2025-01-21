"use client";

import { useState, useEffect } from "react";
import { Button } from "@nextui-org/react";
import {
  Table,
  TableHeader,
  TableBody,
  TableColumn,
  TableRow,
  TableCell,
} from "@nextui-org/react";
import { Plus, Edit2, Trash2 } from "lucide-react";
import { ChannelCategoriesMap } from "@/lib/config/channelTypes";
import { getChannelCategories, updateChannelCategories } from "@/lib/services/channelCategories";
import { EditCategoryModal } from "./EditCategoryModal";
import { DeleteCategoryModal } from "./DeleteCategoryModal";

export default function ChannelTypesClient() {
  const [categories, setCategories] = useState<ChannelCategoriesMap>({});
  const [isLoading, setIsLoading] = useState(true);
  const [editCategory, setEditCategory] = useState<string | null>(null);
  const [deleteCategory, setDeleteCategory] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  useEffect(() => {
    loadCategories();
  }, []);

  async function loadCategories() {
    try {
      const data = await getChannelCategories();
      setCategories(data);
    } catch (error) {
      console.error("Error loading categories:", error);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="container mx-auto p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Channel Types</h1>
          <p className="text-gray-400">Manage channel categories and types</p>
        </div>
        <Button
          onClick={() => setIsAddModalOpen(true)}
          className="bg-primary text-white hover:bg-primary/80"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Category
        </Button>
      </div>

      <Table
        aria-label="Channel categories table"
        classNames={{
          wrapper: "bg-black",
          th: "bg-blackLight text-white",
          td: "text-white",
        }}
      >
        <TableHeader>
          <TableColumn>CATEGORY</TableColumn>
          <TableColumn>DESCRIPTION</TableColumn>
          <TableColumn>TYPES</TableColumn>
          <TableColumn width={100}>ACTIONS</TableColumn>
        </TableHeader>
        <TableBody
          emptyContent={isLoading ? "Loading..." : "No categories found"}
          isLoading={isLoading}
        >
          {Object.entries(categories).map(([id, category]) => (
            <TableRow key={id}>
              <TableCell>{category.name}</TableCell>
              <TableCell>{category.description}</TableCell>
              <TableCell>
                <div className="flex flex-wrap gap-2">
                  {category.types.map((type) => (
                    <span
                      key={type.type}
                      className="rounded-full bg-blackLight px-3 py-1 text-sm text-white"
                    >
                      {type.type}
                    </span>
                  ))}
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setEditCategory(id)}
                    className="h-8 w-8 p-0"
                  >
                    <Edit2 className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setDeleteCategory(id)}
                    className="h-8 w-8 p-0 text-red-500 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <EditCategoryModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSave={async (category) => {
          const newCategories = {
            ...categories,
            [category.id]: category,
          };
          await updateChannelCategories(newCategories);
          await loadCategories();
          setIsAddModalOpen(false);
        }}
      />

      {editCategory && (
        <EditCategoryModal
          isOpen={true}
          onClose={() => setEditCategory(null)}
          initialData={categories[editCategory]}
          onSave={async (category) => {
            const newCategories = {
              ...categories,
              [category.id]: category,
            };
            await updateChannelCategories(newCategories);
            await loadCategories();
            setEditCategory(null);
          }}
        />
      )}

      {deleteCategory && (
        <DeleteCategoryModal
          isOpen={true}
          onClose={() => setDeleteCategory(null)}
          category={categories[deleteCategory]}
          onConfirm={async () => {
            const newCategories = { ...categories };
            delete newCategories[deleteCategory];
            await updateChannelCategories(newCategories);
            await loadCategories();
            setDeleteCategory(null);
          }}
        />
      )}
    </div>
  );
}
