"use client";
import { useState, memo, useCallback, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { useUser } from "@/lib/store/user";
import { ModalHeader, ModalContent, ModalBody, ModalFooter } from "@nextui-org/react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { defaultChannelCategories } from "@/lib/config/channelTypes";
import { getChannelCategories } from "@/lib/services/channelCategories";

// Memoize the card component to prevent unnecessary re-renders
const ChannelTypeCard = memo(({ type, icon: Icon, description, isSelected, onClick }) => (
  <div
    onClick={onClick}
    className={cn(
      "cursor-pointer rounded-lg border p-4 transition-colors",
      "bg-background hover:bg-blackLight/50",
      isSelected ? "border-primary bg-primary/5 dark:bg-primary/10" : "border-blackLighter hover:border-primary/50"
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

export default function CreateChannelModal({ prjName, category, onClose }) {
  const [channelName, setChannelName] = useState("");
  const [channelType, setChannelType] = useState("");
  const [activeCategory, setActiveCategory] = useState("communication");
  const [isLoading, setIsLoading] = useState(false);
  const [channelCategories, setChannelCategories] = useState(defaultChannelCategories);
  const user = useUser.getState().user;
  const supabase = createClient();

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

    const channelId = `${prjName}_${category}_${channelName}`.toLowerCase().replace(/\s+/g, "_");

    try {
      // Get project ID
      const { data: project } = await supabase.from("projects").select("id").eq("name", prjName).single();

      if (!project) throw new Error("Project not found");

      // Get category ID
      const { data: categoryData } = await supabase
        .from("project_categories")
        .select("id")
        .eq("category_name", category)
        .eq("project_name", prjName)
        .single();

      if (!categoryData) throw new Error("Category not found");

      // Create channel
      const { data: channel, error: channelError } = await supabase
        .from("project_channels")
        .insert({
          channel_id: channelId,
          channel_name: channelName,
          channel_type: channelType,
          project_name: prjName,
          project_id: project.id,
          channel_parent: categoryData.id,
          creator: user?.id,
        })
        .select()
        .single();

      if (channelError) throw channelError;

      // Create chat entry for the channel
      const { data: chat, error: chatError } = await supabase
        .from("chats")
        .insert({
          type: "project_chat",
          channel_id: channelId,
          project_id: project.id,
          participants: [user?.id],
        })
        .select()
        .single();

      if (chatError) throw chatError;

      // Create project_chats entry
      const { error: projectChatError } = await supabase.from("project_chats").insert({
        id: chat.id,
        project_id: project.id,
        category_id: categoryData.id,
        category_name: category,
        channel_id: channelId,
        channel_name: channelName,
      });

      if (projectChatError) throw projectChatError;

      // Create initial welcome message
      if (channelType === "Chat") {
        const { error: messageError } = await supabase.from("chat_messages").insert({
          chat_id: chat.id,
          content: `Welcome to ${channelName}!`,
          sender_id: user?.id,
        });

        if (messageError) throw messageError;
      }

      setIsLoading(false);
      onClose();
    } catch (error) {
      console.error("Error creating channel:", error);
      setIsLoading(false);
    }
  }, [channelName, channelType, prjName, category, user?.id, onClose]);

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
      {/* <Modal> */}
      <ModalContent className="max-w-5xl rounded-3xl border border-blackLighter bg-black">
        <ModalHeader className="flex flex-col gap-1 border-b border-blackLighter px-6 py-4">
          <h2 className="text-2xl font-bold text-white">Create New Channel</h2>
        </ModalHeader>

        <ModalBody className="gap-6 p-6">
          <div className="mb-6">
            <label className="mb-2 block text-sm font-medium text-white">Channel Name</label>
            <Input
              value={channelName}
              onChange={(e) => setChannelName(e.target.value)}
              className="w-full border border-blackLighter bg-blackLight text-white placeholder:text-white/50"
              placeholder="Enter channel name"
            />
          </div>

          <div className="space-y-4">
            <label className="block text-sm font-medium text-white">Channel Type</label>
            <Tabs value={activeCategory} onValueChange={setActiveCategory} orientation="vertical" className="flex min-h-[500px] gap-6">
              <div className="sticky top-0 h-full">
                <TabsList className="flex h-full w-44 flex-col justify-start rounded-lg border border-blackLighter bg-blackLight p-1">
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

              <div className="relative flex-1">
                <ScrollArea className="h-[500px]">
                  <TabsContent value={activeCategory} className="mt-0 h-full">
                    {Object.entries(channelCategories).map(([id, cat]) => (
                      <CategoryContent key={id} category={cat} channelType={channelType} onSelectType={handleSelectType} />
                    ))}
                  </TabsContent>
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
      {/* </Modal> */}
    </>
  );
}
