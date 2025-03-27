import { createClient } from "@/utils/supabase/client";
import { ChannelCategoriesMap, ChannelType, defaultChannelCategories } from "../config/channelTypes";
import { MessageSquare } from "lucide-react";

export async function getChannelCategories(): Promise<ChannelCategoriesMap> {
  const supabase = createClient();

  try {
    const { data: categories, error } = await supabase.from("channel_categories").select("*").order("id");
    ``;
    if (error) {
      console.error("Error fetching channel categories:", error);
      return defaultChannelCategories;
    }

    if (!categories || categories.length === 0) {
      return defaultChannelCategories;
    }

    // Transform the data into our ChannelCategoriesMap format
    const categoriesMap: ChannelCategoriesMap = {};
    categories.forEach((category) => {
      categoriesMap[category.id] = {
        id: category.id,
        name: category.name || "", // Provide empty string as fallback
        description: category.description || "", // Provide empty string as fallback
        types: Array.isArray(category.types)
          ? category.types
              .map((type) => {
                if (typeof type === "object" && type !== null && "type" in type) {
                  return {
                    type: String(type.type || ""),
                    icon: type.icon || MessageSquare,
                    description: String(type.description || ""),
                  };
                }
                return null;
              })
              .filter((type): type is ChannelType => type !== null)
          : [],
      };
    });

    return categoriesMap;
  } catch (error) {
    console.error("Error in getChannelCategories:", error);
    return defaultChannelCategories;
  }
}

export async function updateChannelCategories(categories: ChannelCategoriesMap) {
  const supabase = createClient();

  try {
    const { error } = await supabase.from("channel_categories").upsert(
      Object.values(categories).map((category) => ({
        id: category.id,
        name: category.name,
        description: category.description,
        types: category.types.map((type) => ({
          type: type.type,
          description: type.description,
          icon: type.icon.name, // Store only the icon name instead of the full component
        })),
      })),
    );

    if (error) {
      console.error("Error updating channel categories:", error);
      throw error;
    }
  } catch (error) {
    console.error("Error in updateChannelCategories:", error);
    throw error;
  }
}
