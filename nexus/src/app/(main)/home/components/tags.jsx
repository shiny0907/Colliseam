import TagItem from "./tags-item";
import "@/app/ui/styles.module.css";
import { createClient } from "@/utils/supabase/server";

export default async function Tags() {
  const supabase = await createClient();
  const { data: followedTags, error } = await supabase.rpc("get_followed_tags", { max: 4 });
  if (error) {
    console.error(error);
    return <div>Error loading tags</div>;
  }

  return (
    <>
      <nav className="flex items-center justify-between border-t border-blackLight px-3 pt-5">
        <h1 className={`text-xl font-bold`}>Followed Tags</h1>
        <button className="text-sm opacity-50">View All</button>
      </nav>

      <div className={`flex flex-col items-start`}>
        {followedTags.map((tagData) => {
          return <TagItem key={tagData.slug} name={tagData.name} slug={tagData.slug} numPosts={tagData.num_posts} />;
        })}
        <button className="ml-3 mt-1.5 text-sm opacity-50">View More</button>
      </div>
    </>
  );
}
