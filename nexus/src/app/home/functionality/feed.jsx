import { createClient } from "@/utils/supabase/client";
import Post from "../components/post";
import { useEffect, useState } from "react";

export default function Feed() {
  const supabase = createClient();
  const [author, setAuthor] = useState(null);
  const [community, setCommunity] = useState(null);
  const date = new Date();

  // Dummy data
  const { datePosted, authorID, title, communityID, numUpvotes, numDownvotes, comments, numViews, images, images2, flairs, content } = {
    datePosted: `${date.getDate()}/${date.getMonth()}/${date.getFullYear()}`,
    authorID: "a1983a9e-dbd9-4b28-a255-3f395627c8ce",
    title: "title",
    communityID: "1",
    numUpvotes: 0,
    numDownvotes: 0,
    comments: [],
    numViews: 0,
    images: [
      "https://cdn.discordapp.com/attachments/1238446257861693531/1245579199020793856/image.png?ex=66594386&is=6657f206&hm=13746f70b20d610f3dfd97f35dacab811e2663d77951eaac397e8c46cc5f9250&",
    ],
    images2: [
      "https://cdn.discordapp.com/attachments/1238446257861693531/1245549964688490516/image.png?ex=6659284c&is=6657d6cc&hm=5cc3fdc723a0a871e3c0d29c148000c8f5f091041daf120bf671249bc71de87e&",
      "https://cdn.discordapp.com/attachments/1238446257861693531/1245423902524702760/image.png?ex=66595ba5&is=66580a25&hm=b7f9e1e49ea7e721cc9a263e31214f7e1bc9f8c84afd2d23c24d8154e3fd79bc&",
    ],
    flairs: ["flair1", "flair2", "flair3"],
    content: `Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nullam consectetur,
    elit nec gravida ultricies, felis nisi aliquam nunc, nec ultricies nunc nunc nec nunc.`,
  };

  useEffect(() => {
    const fetchAuthorAndCommunity = async () => {
      const user = supabase.auth.getUser();
      if (!user) {
        console.log("Error fetching user info");
        return;
      }

      const { data: authorData, error: authorError } = await supabase
        .from("profiles")
        .select("full_name, username, avatar_url")
        .eq("id", authorID)
        .single();
      if (authorError) console.log("Error fetching author info: ", authorError.message);
      setAuthor(authorData);

      const { data: communityData, error: communityError } = await supabase
        .from("communities")
        .select("name, icon_image")
        .eq("id", communityID)
        .single();
      if (communityError) console.log("Error fetching community info: ", communityError.message);
      setCommunity(communityData);
    };

    fetchAuthorAndCommunity();
  }, []);

  return (
    <div className={`w-full bg-red-400 overflow-x-hidden flex flex-col`}>
      {author && community && (
        <>
          <Post
            datePosted={datePosted}
            authorID={authorID}
            authorName={author.full_name}
            authorUsername={author.username}
            title={title}
            communityName={community.name}
            communityIcon={community.icon_image}
            numUpvotes={numUpvotes}
            numDownvotes={numDownvotes}
            comments={comments}
            numViews={numViews}
            images={[]}
            flairs={flairs}
            content={content}
          />
          <Post
            datePosted={datePosted}
            authorID={authorID}
            authorName={author.full_name}
            authorUsername={author.username}
            title={title}
            communityName={community.name}
            communityIcon={community.icon_image}
            numUpvotes={numUpvotes}
            numDownvotes={numDownvotes}
            comments={comments}
            numViews={numViews}
            images={images}
            flairs={flairs}
            content={content}
          />
          <Post
            datePosted={datePosted}
            authorID={authorID}
            authorName={author.full_name}
            authorUsername={author.username}
            title={title}
            communityName={community.name}
            communityIcon={community.icon_image}
            numUpvotes={numUpvotes}
            numDownvotes={numDownvotes}
            comments={comments}
            numViews={numViews}
            images={images2}
            flairs={flairs}
            content={content}
          />
        </>
      )}
    </div>
  );
}
