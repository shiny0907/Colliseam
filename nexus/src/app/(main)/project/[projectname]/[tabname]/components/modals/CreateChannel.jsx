"use client";
import { useState, memo, useCallback, useEffect } from "react";
import { useUser } from "@/lib/store/zustand/user";
import { ModalHeader, ModalContent, ModalBody, ModalFooter } from "@heroui/react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { defaultChannelCategories } from "@/lib/types/channelTypes";
import { getChannelCategories } from "@/lib/services/channelCategories";
import { useProject } from "@/app/(main)/project/context/ProjectContext";
import { useNavigation } from "@/lib/store/zustand/navigation";
import { createChannel } from "@/lib/api/channels";

// Memoize the card component to prevent unnecessary re-renders
const ChannelTypeCard = memo(({ type, icon: Icon, description, isSelected, onClick }) => (
  <div
    onClick={onClick}
    className={cn(
      "cursor-pointer rounded-lg border p-4 transition-colors",
      "bg-background hover:bg-blackLight/50",
      isSelected ? "border-primary bg-primary/5 dark:bg-primary/10" : "border-blackLighter hover:border-primary/50",
    )}
  >
    <div className="mb-2 flex items-center space-x-3">
      <Icon className={cn("h-5 w-5", isSelected ? "text-primary" : "text-gray-500 dark:text-gray-400")} />
      <span className={cn("font-medium", isSelected ? "text-primary" : "text-white")}>{type}</span>
    </div>
    <p className="text-sm text-gray-400">{description}</p>
  </div>
));
ChannelTypeCard.displayName = "ChannelTypeCard";

// Memoize the category content to prevent unnecessary re-renders
const CategoryContent = memo(({ category, channelType, onSelectType }) => (
  <div>
    <div className="mb-4">
      <h3 className="text-lg font-medium text-white">{category.name}</h3>
      <p className="text-sm text-gray-400">{category.description}</p>
    </div>

    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {category.types.map((type) => (
        <ChannelTypeCard key={type.type} {...type} isSelected={channelType === type.type} onClick={() => onSelectType(type.type)} />
      ))}
    </div>
  </div>
));
CategoryContent.displayName = "CategoryContent";

export default function CreateChannelModal({ onClose }) {
  const [channelName, setChannelName] = useState("");
  const [discussionName, setDiscussionName] = useState("");
  const [channelType, setChannelType] = useState("");
  const [activeCategory, setActiveCategory] = useState("communication");
  const [isLoading, setIsLoading] = useState(false);
  const [channelCategories, setChannelCategories] = useState(defaultChannelCategories);
  const user = useUser.getState().user;
  const { project } = useProject();
  const { categoryID, channelID, channelUUID } = useNavigation();

  useEffect(() => {
    async function loadCategories() {
      const categories = await getChannelCategories();
      setChannelCategories(categories);
    }
    loadCategories();
  }, []);

  const handleCreateChannel = useCallback(async () => {
    if (!channelName.trim()) return;
    setIsLoading(true);

    try {
      // Ensure project ID and category ID are valid numbers
      const projectId = project?.id ? Number(project.id) : null;
      const categoryId = categoryID ? Number(categoryID) : null;
      console.log("Project ID:", projectId);
      console.log("Category ID:", categoryId);

      if (!projectId) {
        throw new Error("Invalid project ID");
      }

      if (!categoryId) {
        throw new Error("Invalid category ID");
      }

      console.log("Creating channel:", {
        channelName,
        channelType,
        categoryID: categoryId,
        projectID: projectId,
        user_id: user?.id,
      });

      const { channel, channelError } = await createChannel({
        projectID: projectId,
        channelName,
        channelType,
        categoryID: categoryId,
        user_id: user?.id || "system", // Provide a default if user ID is missing
      });

      if (channelError) {
        console.error("Channel error details:", channelError);
        throw new Error(`Failed to create channel: ${channelError.message || JSON.stringify(channelError)}`);
      }

      console.log("Channel created:", channel);

      setIsLoading(false);
      onClose();
    } catch (error) {
      console.error("Error creating channel:", error);
      setIsLoading(false);
    }
  }, [channelName, channelType, project?.id, categoryID, user?.id, onClose]);

  const handleSelectType = useCallback((type) => {
    setChannelType(type);
  }, []);

  const handleClose = useCallback(() => {
    setChannelName("");
    setChannelType("");
    setActiveCategory("communication");
    onClose();
  }, [onClose]);

  return (
    <>
      <ModalContent className="max-w-4xl rounded-3xl border border-blackLighter bg-black">
        <ModalHeader className="flex flex-col gap-1 border-b border-blackLighter px-6 py-4">
          <h2 className="text-2xl font-bold text-white">Create New Channel</h2>
        </ModalHeader>

        <ModalBody className="flex flex-col gap-6 p-6">
          <div>
            <input
              value={channelName}
              onChange={(e) => setChannelName(e.target.value)}
              className="w-full rounded-full border border-blackLight bg-blackLight px-5 py-2.5 text-white outline-none transition-colors placeholder:text-white/50 focus:border-white/50"
              placeholder="Enter channel name"
            />
            {/* {channelType === "Discussion" && (
              <input
                value={discussionName}
                onChange={(e) => setDiscussionName(e.target.value)}
                className="mt-4 w-full rounded-full border border-blackLight bg-blackLight px-5 py-2.5 text-white outline-none transition-colors placeholder:text-white/50 focus:border-white/50"
                placeholder="Enter discussion name"
              />
            )} */}
          </div>

          <div className="flex flex-col space-y-4">
            <label className="block text-sm font-medium text-white">Channel Type</label>
            <Tabs value={activeCategory} onValueChange={setActiveCategory} orientation="vertical" className="flex gap-6">
              <div className="w-44">
                <TabsList className="flex w-full flex-col justify-start p-1">
                  {Object.entries(channelCategories).map(([id, cat]) => (
                    <TabsTrigger
                      key={id}
                      value={id}
                      className="justify-start rounded-md px-4 py-3 text-left text-white transition-colors data-[state=active]:bg-primary data-[state=active]:text-white"
                    >
                      {cat.name}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </div>

              <div className="flex-1">
                <ScrollArea className="max-h-[60vh] pr-4">
                  {Object.entries(channelCategories).map(([id, cat]) => (
                    <TabsContent key={id} value={id} className="mt-0 data-[state=inactive]:hidden">
                      <CategoryContent category={cat} channelType={channelType} onSelectType={handleSelectType} />
                    </TabsContent>
                  ))}
                </ScrollArea>
              </div>
            </Tabs>
          </div>
        </ModalBody>

        <ModalFooter className="border-t border-blackLighter px-6 py-4">
          <Button variant="outline" onClick={handleClose} className="border-blackLighter/10 bg-blackLight text-white hover:bg-blackLighter">
            Cancel
          </Button>
          <Button
            onClick={handleCreateChannel}
            disabled={isLoading || !channelName.trim() || !channelType}
            className="bg-primary text-white hover:bg-primary/80 disabled:opacity-50"
          >
            {isLoading ? "Creating..." : "Create Channel"}
          </Button>
        </ModalFooter>
      </ModalContent>
    </>
  );
}
