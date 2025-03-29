import { User } from "@supabase/supabase-js";
import { create } from "zustand";
import { Json } from "@/lib/types/supabase";

interface UserState {
  user: User | undefined;
}

export interface ProfileState {
  profile:
    | {
        aboutme: Json | null;
        admin: boolean | null;
        availability: Json | null;
        avatar_url: string | null;
        banner_url: string | null;
        comments_saved: number[] | null;
        connections: Json | null;
        created_at: string | null;
        full_name: string | null;
        id: string;
        list_comments: number[] | null;
        list_posts: number[] | null;
        points: number | null;
        posts_saved: number[] | null;
        skills: string[] | null;
        uemail: string | null;
        updated_at: string | null;
        username: string | null;
        website: string | null;
      }
    | undefined;
}

export const useUser = create<UserState>()((set) => ({
  user: undefined,
  profile: undefined,
}));

export const useProfile = create<ProfileState>()((set) => ({
  profile: undefined,
}));
