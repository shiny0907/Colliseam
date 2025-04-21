"use client";
import Image from "next/image";
import Link from "next/link";

export default function ProjectItem({ isPinned = false, name, title, image }) {
    if (title.length > 10) {
        title = title.slice(0, 10) + "...";
    }

    function getLastPressed() {
        const projectStorage = JSON.parse(localStorage.getItem("projectStorage")) || {};
        return projectStorage[name]?.currentRoute;
    }
    let lastPressed = getLastPressed();
    // console.log("Last Pressed:", lastPressed);

    return (
        <div className="w-full rounded-full">
            <Link
                href={lastPressed !== undefined ? `${lastPressed}` : `/project/${name}`}
                className="pointer-events-auto"
                draggable="false"
                onDragStart={(e) => e.preventDefault()}
            >
                {image !== `'''default.jpg''::text'::text` && (
                    <Image
                        src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/projects/${name}/${image}`}
                        alt={`Project Icon for ${title} project`}
                        width={100}
                        height={100}
                        className="pointer-events-none size-[51px] select-none rounded-full border border-blackLighter object-cover"
                        draggable="false"
                        onDragStart={(e) => e.preventDefault()}
                    />
                )}
            </Link>
        </div>
    );
}
