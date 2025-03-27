import AllChats from "@/app/(main)/(chat)/components/AllChats";

export default async function Messages(props: { searchParams: Promise<any> }) {
  const searchParams = await props.searchParams;
  const encodedId = searchParams?.id;
  console.log("Encoded Chat ID:", encodedId);
  const decodedId = encodedId ? atob(encodedId) : null;
  console.log("Decoded Chat ID:", decodedId);

  // @ts-expect-error
  return <AllChats chat_id={decodedId} isDiscussion={false} />;
}
