"use client";
import { useState, memo, useCallback, useEffect } from "react";
import { useUser } from "@/lib/store/zustand/user";
import { ModalHeader, ModalContent, ModalBody, ModalFooter } from "@heroui/react";
import { Button } from "@/components/ui/button";
import { useProject } from "@/app/(main)/project/context/ProjectContext";

// Memoize the card component to prevent unnecessary re-renders

export default function CreateCategoryModal({ onClose }: { onClose: () => void }) {
  const [categoryName, setCategoryName] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const user = useUser.getState().user;
  const { project } = useProject();

  const handleCreateCategory = useCallback(async () => {
    if (!categoryName.trim()) return;
    setIsLoading(true);
    console.log("Handle category create clicked");
    try {
      console.log("Creating category:", {
        categoryName,
      });
      const response = await fetch("/api/projects/categories", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          categoryName: categoryName.trim(),
          projectID: project?.id,
          projectName: project?.name,
        }),
      });

      const data = await response.json();
      console.log("Category created:", data);

      setIsLoading(false);
      onClose();
    } catch (error) {
      console.error("Error creating channel:", error);
      setIsLoading(false);
    }
  }, [project?.id, user?.id, categoryName, onClose]);

  const handleClose = useCallback(() => {
    setCategoryName("");
    setIsLoading(false);
    onClose();
  }, [onClose]);

  return (
    <>
      <ModalContent className="max-w-4xl rounded-2xl border border-blackLighter/50 bg-black">
        <ModalHeader className="flex flex-col gap-1 border-b border-blackLighter/50 px-6 py-4">
          <h2 className="text-2xl font-bold text-white">Create New Category</h2>
        </ModalHeader>

        <ModalBody className="flex flex-col gap-6 p-6">
          <div>
            <input
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
              className="w-full rounded-full border border-blackLight bg-blackLight px-5 py-2.5 text-white outline-none transition-colors placeholder:text-white/50 focus:border-white/50"
              placeholder="Enter category name"
            />
          </div>
        </ModalBody>

        <ModalFooter className="border-t border-blackLighter/50 px-6 py-4">
          <Button
            variant="outline"
            onClick={handleClose}
            className="rounded-full border-blackLighter/50 bg-blackLight text-white hover:bg-blackLighter"
          >
            Cancel
          </Button>
          <Button
            onClick={handleCreateCategory}
            disabled={isLoading || !categoryName.trim()}
            className="rounded-full bg-primary text-white hover:bg-primary/80 disabled:opacity-50"
          >
            {isLoading ? "Creating..." : "Create Category"}
          </Button>
        </ModalFooter>
      </ModalContent>
    </>
  );
}
