import { useEffect, useRef, useState } from "react";

export default function TagsMenu({
  allTags,
  tags,
  setTags,
  toggleMenu,
}: {
  allTags: any;
  tags: string[];
  setTags: Function;
  toggleMenu: Function;
}) {
  const [availableTags, setAvailableTags] = useState(
    allTags.filter((tag) => !tags.includes(tag.name))
  );
  const [query, setQuery] = useState("");
  const tagsMenuRef = useRef(null);
  useEffect(() => {
    const pattern = RegExp(query, "i");
    setAvailableTags(
      allTags.filter(
        (item) => pattern.test(item.name) && !tags.includes(item.name)
      )
    );
  }, [query]);

  useEffect(() => {
    function clikedOutside(event) {
      if (tagsMenuRef.current && !tagsMenuRef.current.contains(event.target)) {
        toggleMenu(false);
      }
    }
    document.addEventListener("mousedown", clikedOutside);
    return () => {
      document.removeEventListener("mousedown", clikedOutside);
    };
  }, [tagsMenuRef]);

  return (
    // make mt dynamic or sm to adjust
    <div
      ref={tagsMenuRef}
      className="overflow-y-hidden hover:overflow-y-auto hover:scrollbar-thin flex flex-col absolute w-full max-h-52 mt-16 p-3 rounded-3xl bg-[#111111] text-white border border-white/10 z-10 "
    >
      <input
        type="text"
        value={query}
        placeholder="Search tag"
        className="rounded-3xl text-sm py-2 px-4 mb-2 bg-[#222222]"
        onChange={(e) => setQuery(e.target.value)}
      />
      {availableTags.map((tag, tagIndex) => {
        return (
          <button
            key={tagIndex}
            type="button"
            className="rounded-full p-1 w-full hover:bg-[#222222] text-left"
            onClick={() => {
              if (!tags.includes(tag.name) && tags.length < 5) {
                setTags([...tags, tag.name]);
                toggleMenu(false);
              }
            }}
          >
            <h1 className="text-white text-sm ml-3">{tag.name}</h1>
            <p className="text-white/50 ml-3 text-xs">{tag.posts}</p>
          </button>
        );
      })}
    </div>
  );
}
