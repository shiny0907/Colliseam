import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { Autocomplete, AutocompleteItem, AutocompleteSection } from "@nextui-org/react";
import { useAsyncList } from "@react-stately/data";
import { SearchIcon } from "@/app/(main)/ui/components/miscIcons";
import Image from "next/image";

export default function SearchBar({ onSearch }) {
  const [search, setSearch] = useState("");
  const supabase = createClient();

  const { items, isLoading } = useAsyncList({
    async load({ signal, filterText }) {
      const { data: projects, error } = await supabase
        .from("projects")
        .select(
          `
        *,
        profiles (full_name)
      `,
        )
        .ilike("name", `%${filterText}%`)
        .limit(4);
      console.log(projects);
      if (error) console.error(error);

      const { data: users, error: userError } = await supabase
        .from("profiles")
        .select("full_name, username, avatar_url")
        .ilike("username", `%${filterText}%`)
        .limit(4)
        .order("points", { ascending: false });
      if (userError) console.error(userError);

      const { data: tags, error: tagError } = await supabase
        .from("tags")
        .select("name, list_posts")
        .ilike("name", `%${filterText}%`)
        .limit(4)
        .order("list_posts", { ascending: false });
      if (tagError) console.error(tagError);

      return {
        items: [
          { type: "section", name: "Projects", items: projects },
          { type: "section", name: "Users", items: users },
          { type: "section", name: "Tags", items: tags },
        ],
      };
    },
  });

  useEffect(() => {
    if (search.length > 2) items.load();
  }, [search]);

  return (
    <Autocomplete
      aria-label="Search"
      placeholder="Explore"
      value={search}
      onChange={setSearch}
      loading={isLoading}
      onSelectionChange={(value) => onSearch(value)}
      listboxProps={{
        className: "w-full bg-black text-white rounded-2xl p-6 border border-blackLight",
        classNames: {
          list: "grid grid-cols-2 gap-4",
        },
      }}
      popoverProps={{
        classNames: {
          content: "p-0",
        },
      }}
      className="rounded-full bg-blackLight"
      classNames={{ listboxWrapper: "max-h-full" }}
      selectorButtonProps={{
        className: "hidden",
      }}
      clearButtonProps={{
        className: "hidden",
      }}
      startContent={<SearchIcon size="28" />}
      allowsCustomValue
      onClick={(e) => e.target.focus()}
    >
      <AutocompleteSection title="In Tags:" className="font-bold" classNames={{ group: "grid grid-cols-2 gap-4" }}>
        {items[2]?.items.map((item) => (
          <AutocompleteItem
            key={item.name}
            textValue={item.name}
            className="rounded-lg border border-blackLight text-white hover:bg-white hover:text-black"
          >
            <div className="p-1">
              <p className="text-sm">{item.name}</p>
              <p className="text-xs font-semibold text-gray2">{item.list_posts.length} posts</p>
            </div>
          </AutocompleteItem>
        ))}
      </AutocompleteSection>
      <AutocompleteSection title="In Users:" className="font-bold" classNames={{ group: "grid grid-cols-2 gap-4" }}>
        {items[1]?.items.map((item) => (
          <AutocompleteItem
            key={item.username}
            textValue={item.username}
            className="rounded-lg border border-blackLight text-white hover:bg-white hover:text-black"
          >
            <div className="flex items-center p-1">
              <Image
                src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${item.avatar_url}`}
                width={64}
                height={64}
                alt={item.full_name}
                className="h-8 w-8 rounded-full"
              />
              <div className="ml-2 flex flex-col text-sm">
                <p className="leading-none">{item.full_name}</p>
                <p className="text-gray2">@{item.username}</p>
              </div>
            </div>
          </AutocompleteItem>
        ))}
      </AutocompleteSection>
      <AutocompleteSection title="In Projects:" className="col-span-2 font-bold" classNames={{ group: "grid grid-cols-4 gap-4" }}>
        {items[0]?.items.map((item) => (
          <AutocompleteItem
            key={item.name}
            textValue={item.name}
            className="rounded-lg border border-blackLight text-white hover:bg-white hover:text-black"
          >
            <div className="p-1 text-sm">
              <p>{item.name}</p>
              <p className="text-gray2">{item.profiles.full_name}</p>
            </div>
          </AutocompleteItem>
        ))}
      </AutocompleteSection>
    </Autocomplete>
  );
}
