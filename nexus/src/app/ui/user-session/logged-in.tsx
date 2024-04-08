'use client'
import { signOut } from "next-auth/react";
import { useState, useEffect } from "react";
import Link from "next/link";
import { handleSpecificLoad } from "@/global/functionality/storing";
import axios from "axios";
import Image from "next/image";

export default function LoggedIn() {
    const handleSignOut = () => {
        signOut();
    };

    const [prfl, setPrfl] = useState("https://daisyui.com/images/stock/photo-1534528741775-53994a69daeb.jpg");
    const userName = "RegentNight2907";

    useEffect(() => {
        const fetchImage = async () => {
            try {
                const response = await axios.get(`/api/getprflimg?username=${userName}`, {
                    responseType: 'arraybuffer'
                });

                if (response.status !== 200) {
                    throw new Error('Error fetching image');
                }

                // Convert array buffer to blob
                const blob = new Blob([Buffer.from(response.data)], { type: 'image/jpeg' });
                // Create object URL from blob
                const imageUrl = URL.createObjectURL(blob);

                // Set the image URL
                setPrfl(imageUrl);
                alert("Image URL set: " + imageUrl);

            } catch (error) {
                console.error('Error fetching image:', error);
            }
        };

        fetchImage();
    }, [userName]);

    return (
        <div className="flex-none">
            <div className="dropdown dropdown-end">
                <div tabIndex={0} role="button" className="btn btn-ghost btn-circle avatar">
                    <div className="w-12 rounded-full">
                        <Image
                            src={prfl}
                            alt="Profile"
                            width={100} // Adjust width as needed
                            height={100} // Adjust height as needed
                        />
                    </div>
                </div>
                <ul tabIndex={0} className="menu menu-sm dropdown-content mt-3 z-[1] p-2 shadow bg-base-100 rounded-box w-52">
                    <li>
                        <Link href={`/profile/${handleSpecificLoad("username")}`} className="justify-between">
                            Profile
                            <span className="badge">New</span>
                        </Link>
                    </li>
                    <li><Link href="settings">Overview</Link></li>
                    <li><Link href="settings">Your Courses</Link></li>
                    <li><Link href="settings">Notifications</Link></li>
                    <li><Link href="/accounts/settings">Settings</Link></li>
                    <li><Link href="" onClick={handleSignOut}>Logout</Link></li>
                </ul>
            </div>
        </div>
    );
}
