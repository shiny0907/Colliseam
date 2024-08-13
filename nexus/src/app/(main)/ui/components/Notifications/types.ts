import type { StaticImport } from "next/dist/shared/lib/get-img-props";

export interface Notification {
    name: string;
    link: string;
    image: string;
    ad: boolean;
    receiver_id: string;
    follow: boolean;
    reply: boolean;
    like: boolean;
    prj_join_request: boolean;
    read: boolean;
    creator_id: string;
    post_reply: string;
    post_id: string;
  }