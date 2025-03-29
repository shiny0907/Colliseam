import { Metadata } from "next";
import AiNavigationSideBar from "./components/AINavigation";
import LoginModal from "@/app/(main)/ui/components/LoginModal";
import { createClient } from "@/utils/supabase/server";
import InitUser from "@/lib/store/initialize/InitUser";
import { User } from "@supabase/supabase-js";

export const metadata: Metadata = {
  title: "Colliseam | SeamAI.",
  description: "Colliseam - Welcome to the SeamAI Dashboard.",
};

export default async function Layout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError) throw userError;

  const { data, error } = await supabase.from("profiles").select("*").eq("id", user?.id!).single();

  return (
    <div className="flex">
      <AiNavigationSideBar />
      {/* <LoginModal isSignedIn={!!user} /> */}
      {children}
      {/* @ts-expect-error */}
      <InitUser user={user as User | undefined} profile={data} />
    </div>
  );
}
