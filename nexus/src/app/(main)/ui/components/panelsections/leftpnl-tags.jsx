import TagsItem from "./tagsitem";
import { FaChevronDown } from "react-icons/fa";
import { createClient } from "@/utils/supabase/client";
import { useState, useEffect } from "react";

export default function LeftPnlTags({ uid }) {
  const supabase = createClient();

  const [pinnedTags, setPinnedTags] = useState([]);
  const [otherTags, setOtherTags] = useState([]);

  const fetchTags = async () => {
    const { data: pinnedTags, error: pinnedError } = await supabase.from("profiles").select("tags_pinned").eq("id", uid).single();
    if (pinnedError) console.error("Error fetching tags:", pinnedError);
    setPinnedTags(pinnedTags.tags_pinned);

    const maxOtherTagsToShow = Math.max(0, 5 - pinnedTags.tags_pinned.length);

    const { data: followedTags, error } = await supabase.from("profiles").select("tags_following").eq("id", uid).single();
    if (error) console.error("Error fetching tags:", error);
    const otherTags = followedTags.tags_following.filter((tag) => !pinnedTags.tags_pinned.includes(tag)).slice(0, maxOtherTagsToShow);
    setOtherTags(otherTags);
  };

  useEffect(() => {
    fetchTags();
  }, []);

  return (
    <div className={`mt-2 border-t-[1px] border-y-[#222] pt-5 text-base`}>
      <h1 className="mb-3 flex items-center justify-between px-2 font-bold">
        Followed Tags
        <FaChevronDown />
      </h1>

      <div className="flex flex-col gap-2">
        {pinnedTags.length === 0 && otherTags.length === 0 && <p className="text-center">No tags to show</p>}
        {pinnedTags.map((tag, index) => (
          <TagsItem key={index} title={tag} isPinned />
        ))}
        {otherTags.map((tag, index) => (
          <TagsItem key={index} title={tag} />
        ))}
      </div>
    </div>
  );
}
