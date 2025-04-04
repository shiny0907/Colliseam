import { Database } from "@/lib/types/supabase";
import { Json } from "@/lib/types/supabase";

export interface PostContentType {
    ad: boolean
    author: string[] | null
    community: number | null
    content: string | null
    created_at: string
    flairs: string[] | null
    hiddenbymod: boolean
    id: number
    images: Json | null
    is_private: boolean | null
    json_content: Json | null
    num_comments: number | null
    num_downvotes: number | null
    num_upvotes: number | null
    num_views: number | null
    project: number | null
    title: string | null
    type: Database["public"]["Enums"]["type_of_post"]
}