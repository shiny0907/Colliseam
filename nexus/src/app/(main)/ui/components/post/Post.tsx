import type { headerData, footerData, bodyData } from "./types";
import PostHeader from "./PostHeader";
import PostFooter from "./PostFooter";
import PostBody from "./PostBody";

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
  return (
    <div className="flex flex-col gap-3 border-b border-blackLight text-white hover:bg-[#222]/40 px-5 py-3 duration-200">
      <PostHeader {...headerData} />
      <PostBody {...bodyData} />
      <PostFooter {...footerData} />
    </div>
  );
}
