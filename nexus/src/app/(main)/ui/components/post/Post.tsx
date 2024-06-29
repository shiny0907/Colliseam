import type { headerData, footerData, bodyData } from "./types";
import PostHeader from "./PostHeader";
import PostFooter from "./PostFooter";
import PostBody from "./PostBody";
import { useRouter } from "next/navigation";

export default function Post({
  headerData,
  footerData,
  bodyData,
}: {
  headerData: headerData;
  footerData: footerData;
  bodyData: bodyData;
  postID: number;
}) {
  const router = useRouter();

  const handlePostClick = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    if ((e.target as Element).closest("button") || (e.target as Element).closest("a")) {
      return;
    }

    router.push(`/post/${footerData.postID}`);
  };

  return (
    <div
      className="flex flex-col gap-3 border-b border-blackLight text-white hover:bg-[#222]/40 px-5 py-3 duration-200 cursor-pointer"
      onClick={handlePostClick}
    >
      <PostHeader {...headerData} />
      <PostBody {...bodyData} />
      <PostFooter {...footerData} />
    </div>
  );
}
