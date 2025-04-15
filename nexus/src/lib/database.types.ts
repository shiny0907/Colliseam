export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      comments: {
        Row: {
          id: string;
          content: string;
          created_at: string;
          user_id: string;
          post_id: string;
          parent_id: string | null;
          reply_level: number;
        };
        Insert: {
          id?: string;
          content: string;
          created_at?: string;
          user_id: string;
          post_id: string;
          parent_id?: string | null;
          reply_level?: number;
        };
        Update: {
          id?: string;
          content?: string;
          created_at?: string;
          user_id?: string;
          post_id?: string;
          parent_id?: string | null;
          reply_level?: number;
        };
      };
      profiles: {
        Row: {
          id: string;
          username: string;
          full_name: string | null;
          avatar_url: string | null;
        };
        Insert: {
          id: string;
          username: string;
          full_name?: string | null;
          avatar_url?: string | null;
        };
        Update: {
          id?: string;
          username?: string;
          full_name?: string | null;
          avatar_url?: string | null;
        };
      };
      posts: {
        Row: {
          id: string;
          title: string;
          type: string;
          created_at: string;
          user_id: string;
          contentBlocks: Json[];
        };
        Insert: {
          id?: string;
          title: string;
          type: string;
          created_at?: string;
          user_id: string;
          contentBlocks?: Json[];
        };
        Update: {
          id?: string;
          title?: string;
          type?: string;
          created_at?: string;
          user_id?: string;
          contentBlocks?: Json[];
        };
      };
      bookmarks: {
        Row: {
          id: string;
          user_id: string;
          post_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          post_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          post_id?: string;
          created_at?: string;
        };
      };
    };
  };
}
