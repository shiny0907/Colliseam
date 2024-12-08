"use client"
import Image from "next/image";
import { useState } from "react";
import { getAvatarUrlFormatted } from "@/utils/supabase/functions";

export function getUsernameToUrl({username}) {
    const [avatarUrl, setAvatarUrl] = useState([]);

    const fetchAvatarUrls = async () => {
        try {
            const urls = [];
            for (const username of username) {
                const url = await getAvatarUrlFormatted(username);
                urls.push(url);
            }
            setAvatarUrl(urls);
        } catch (error) {
            console.error("Error fetching avatar URLs:", error);
        }
    };

    useEffect(() => {
        fetchAvatarUrls();
    }, []);



    return (
        <>
            {avatarUrl.map((url, index) => (
                <Image
                    key={index}
                    src={url}
                    alt={`Avatar ${index + 1}`}
                    width={30}
                    height={30}
                />
                )
            )}
        </>
    )

}
