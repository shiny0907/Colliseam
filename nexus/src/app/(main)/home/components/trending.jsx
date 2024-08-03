import TrendItem from "./trend-item";
import "@/app/ui/styles.module.css";
import { createClient } from "@/utils/supabase/server";

export default async function Trending() {
  const supabase = createClient();
  const { data: topPostsData, error } = await supabase
    .from("posts")
    .select(
      `
    *,
    profiles (full_name)
  `,
    )
    .order("num_upvotes", { ascending: false })
    .limit(4);

  return (
    <>
      <nav className="flex items-center justify-between pl-3.5 pr-5 pt-5">
        <h1 className={`text-xl font-bold`}>Trending Posts</h1>
        <button className="text-sm opacity-50">View More</button>
      </nav>

      <div className={`flex flex-col`}>
        {topPostsData.map((postData) => {
          const authorData = postData.profiles;
          const thumbnail =
            postData.images.length > 0
              ? `https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/posts/${postData.id}/${postData.images[0]}`
              : null;
          return (
            <TrendItem
              key={postData.id}
              description={postData.title}
              title={authorData.full_name}
              image={thumbnail}
              upvotes={postData.num_upvotes}
              comments={postData.num_comments}
              date={postData.created_at}
              link={`/post/${postData.id}`}
            />
          );
        })}
      </div>
    </>
  );
}
