import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { Autocomplete, AutocompleteItem, AutocompleteSection } from "@nextui-org/react";
import { useAsyncList } from "@react-stately/data";
import { SearchIcon } from "@/app/(main)/ui/components/miscIcons";
import Image from "next/image";

function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

export default function SearchBar({ onSearch }) {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);
  const supabase = createClient();

  let list = useAsyncList({
    async load({ signal, filterText }) {
      const { data, error } = await supabase.rpc("search_data", { filter_text: filterText });
      if (error) console.error(error);

      return {
        items: data,
      };
    },
  });

  useEffect(() => {
    list.setFilterText(debouncedSearch);
  }, [debouncedSearch]);

  return (
    <Autocomplete
      aria-label="Search"
      placeholder="Explore"
      value={search}
      onChange={setSearch}
      onInputChange={(value) => setSearch(value)}
      inputValue={search}
      isLoading={list.isLoading}
      items={list.items}
      onKeyDown={(e) => {
        if (e.key === "Enter") onSearch(search);
      }}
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
      startContent={
        <button onClick={() => onSearch(search)}>
          <SearchIcon size="28" />
        </button>
      }
      allowsCustomValue
      onClick={(e) => e.target.focus()}
    >
      <AutocompleteSection title="In Tags:" className="font-bold" classNames={{ group: "grid grid-cols-2 gap-4" }}>
        {list.items
          .filter((item) => item.table === "tags")
          .map(({ data }) => (
            <AutocompleteItem
              key={data.name}
              className="rounded-lg border border-blackLight text-white hover:bg-white hover:text-black"
              textValue={data.name}
            >
              <div className="p-1">
                <p className="text-sm">{data.name}</p>
                <p className="opacity-75 font-medium text-xs">{data.list_posts.length} posts</p>
              </div>
            </AutocompleteItem>
          ))}
      </AutocompleteSection>
      <AutocompleteSection title="In Users:" className="font-bold" classNames={{ group: "grid grid-cols-2 gap-4" }}>
        {list.items
          .filter((item) => item.table === "profiles")
          .map(({ data }) => (
            <AutocompleteItem
              key={data.username}
              className="rounded-lg border border-blackLight text-white hover:bg-white hover:text-black"
              textValue={data.username}
            >
              <div className="flex items-center p-1">
                <Image
                  src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${data.avatar_url}`}
                  width={64}
                  height={64}
                  alt={data.full_name}
                  className="h-8 w-8 rounded-full"
                />
                <div className="ml-2 flex flex-col text-sm">
                  <p className="leading-none">{data.full_name}</p>
                  <p className="opacity-75 font-medium text-xs">@{data.username}</p>
                </div>
              </div>
            </AutocompleteItem>
          ))}
      </AutocompleteSection>
      <AutocompleteSection title="In Projects:" className="col-span-2 font-bold" classNames={{ group: "grid grid-cols-4 gap-4" }}>
        {list.items
          .filter((item) => item.table === "projects")
          .map(({ data }) => (
            <AutocompleteItem
              key={data.name}
              className="rounded-lg border border-blackLight text-white hover:bg-white hover:text-black"
              textValue={data.name}
            >
              <div className="p-1 text-sm">
                <p>{data.name}</p>
                <p className="mb-4 opacity-75 font-medium text-xs">{data.full_name}</p>
                <p className="text-xs">${data.budget}</p>
                <div className="flex items-center">
                  <ul className="flex gap-1"></ul>
                </div>
              </div>
            </AutocompleteItem>
          ))}
      </AutocompleteSection>
    </Autocomplete>
  );
}
