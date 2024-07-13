import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { Autocomplete, AutocompleteItem } from "@nextui-org/react";
import { useAsyncList } from "@react-stately/data";
import { SearchIcon } from "@/app/(main)/ui/components/miscIcons";

export default function SearchBar({ onSearch }) {
  const [search, setSearch] = useState("");
  const supabase = createClient();

  const { items, isLoading } = useAsyncList({
    async load({ signal, filterText }) {
      const { data, error } = await supabase.from("projects").select("name").ilike("name", `%${filterText}%`).limit(5);
      if (error) console.error(error);
      console.log(data);
      return { items: data };
    },
  });

  useEffect(() => {
    if (search.length > 2) items.load();
  }, [search]);

  return (
    <Autocomplete
      aria-label="Search"
      placeholder="Search for projects"
      value={search}
      onChange={setSearch}
      loading={isLoading}
      onSelectionChange={(value) => onSearch(value)}
      listboxProps={{
        className: "w-full bg-blackLight text-white rounded-lg",
      }}
      className="rounded-full bg-blackLight"
      startContent={<SearchIcon size="28" />}
      allowsCustomValue
      onClick={(e) => e.target.focus()}
    >
      {items.map((item) => (
        <AutocompleteItem key={item.name} className="text-white">
          {item.name}
        </AutocompleteItem>
      ))}
    </Autocomplete>
  );
}
