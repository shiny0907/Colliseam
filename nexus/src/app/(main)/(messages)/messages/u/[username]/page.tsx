import AllChats from "@/app/(main)/(chat)/components/AllChats";
import { Metadata, ResolvingMetadata } from "next";

type Props = {
  params: { username: string }
  searchParams?: { [key: string]: string | string[] | undefined }
}

export async function generateMetadata(
  { params }: Props,
  parent: ResolvingMetadata
): Promise<Metadata> {
  return {
    title: `Colliseam | Messages with ${params.username}`,
    // description: `${params.username} `,
  };
}

export default function Messages({ searchParams }: { searchParams: any }) {
  const encodedId = searchParams?.id;
  console.log("Encoded Chat ID:", encodedId);
  const decodedId = encodedId ? atob(encodedId) : null;
  console.log("Decoded Chat ID:", decodedId);

  // @ts-expect-error
  return <AllChats chat_id={decodedId} isDiscussion={false} />;
}
