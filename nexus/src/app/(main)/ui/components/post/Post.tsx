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
    <div className="flex flex-col gap-3 text-white border-b border-blackLight py-3">
      <PostHeader {...headerData} />
      <PostBody {...bodyData} />
      <PostFooter {...footerData} />
    </div>
  );
}
