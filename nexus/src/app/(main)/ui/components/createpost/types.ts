import type { StaticImport } from "next/dist/shared/lib/get-img-props"

export interface headerData {
    username: string
    tags: string[]
    time: string
    profilePicture: string | StaticImport
    allTags: any
    setTags: Function
    postTypes: string[]
    postType: string
    setPostType: Function
}