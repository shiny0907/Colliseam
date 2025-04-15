"use client";

import CustomInput from "@/app/(accounts)/settings/components/CustomInput";
import { createClient } from "@/utils/supabase/client";
import { useState, useEffect, useRef } from "react";
import { getProfile, updateProfile } from "@/lib/api/user/profile";
import { toast } from "sonner";

// Define interface for profile data to match what the API returns
interface ProfileData {
  username: string | null;
  avatar_url: string | null;
  full_name: string | null;
  display_name: string | null;
  phone_number: string | null;
}

export default function MyAccountSettings() {
  const supabase = createClient();
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [fullName, setFullName] = useState("");
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  
  // Debounce timers
  const displayNameTimerRef = useRef<NodeJS.Timeout | null>(null);
  const fullNameTimerRef = useRef<NodeJS.Timeout | null>(null);

  async function fetchProfile() {
    try {
      setLoading(true);
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) {
        throw userError;
      }

      setUserId(user?.id || null);

      const profile = await getProfile(user?.id!);
      if (!profile) {
        throw new Error("Profile not found");
      }

      setUsername(profile.username || "");
      setDisplayName(profile.display_name || "");
      setFullName(profile.full_name || "");
    } catch (error) {
      console.error("Error fetching profile:", error);
      toast.error("Failed to load profile");
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdateDisplayName(newDisplayName: string) {
    setDisplayName(newDisplayName);

    // Clear any existing timer
    if (displayNameTimerRef.current) {
      clearTimeout(displayNameTimerRef.current);
    }

    // Only update if there's a userId and value has changed
    if (userId) {
      // Set a new timer to update after 1 second
      displayNameTimerRef.current = setTimeout(async () => {
        try {
          await updateProfile(userId, {
            display_name: newDisplayName,
            updated_at: new Date().toISOString(),
          });
          toast.success("Display name updated");
        } catch (error) {
          console.error("Error updating display name:", error);
          toast.error("Failed to update display name");
        }
        // Clear the timer reference
        displayNameTimerRef.current = null;
      }, 1000);
    }
  }

  async function handleUpdateFullName(newFullName: string) {
    setFullName(newFullName);
    
    // Clear any existing timer
    if (fullNameTimerRef.current) {
      clearTimeout(fullNameTimerRef.current);
    }
    
    if (userId) {
      // Set a new timer to update after 1 second
      fullNameTimerRef.current = setTimeout(async () => {
        try {
          setLoading(true);
          await updateProfile(userId, {
            full_name: newFullName,
            updated_at: new Date().toISOString(),
          });
          toast.success("Full name updated");
        } catch (error) {
          console.error("Error updating full name:", error);
          toast.error("Failed to update full name");
        } finally {
          setLoading(false);
          // Clear the timer reference
          fullNameTimerRef.current = null;
        }
      }, 1000);
    }
  }

  // Clean up timers when component unmounts
  useEffect(() => {
    return () => {
      if (displayNameTimerRef.current) {
        clearTimeout(displayNameTimerRef.current);
      }
      if (fullNameTimerRef.current) {
        clearTimeout(fullNameTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    fetchProfile();
  }, []);

  return (
    <main className="flex-1">
      <nav className="sticky top-0 z-50 flex h-[69px] items-center border-b border-blackLight bg-black px-5">
        <h2 className="text-xl font-bold">Profile</h2>
      </nav>

      <section style={{ height: "calc(100vh - 70px)" }} className="scrollbar-thin flex flex-col gap-12 overflow-y-scroll px-5 pt-5">
        <CustomInput
          readOnly
          title={"Username"}
          desc={"Cannot be changed \n (Pay to change)"}
          value={username}
          setValue={setUsername}
          edit={<p className="p-1 text-sm text-white/50">{"(Pay To Change)"}</p>}
        />

        <CustomInput title={"Display Name"} desc={"Name that appears on your profile"} value={displayName} setValue={handleUpdateDisplayName} />

        <CustomInput title={"Full Name"} desc={"Your full name"} value={fullName} setValue={handleUpdateFullName} />
        {/* <div className="flex">
          <div className="w-96">
            <h1 className="text-base font-semibold">Phone No.</h1>
            <p className="text-xs font-medium text-white/75">Your phone number</p>
          </div>
          
          <div className="flex gap-3">
            <input
              value={phoneNo}
              className="w-60 rounded-full border border-transparent bg-blackLight px-4 py-2 outline-none duration-200 placeholder:text-white/50 focus:border-white/50"
              onChange={(e) => handleUpdatePhoneNumber(e.target.value)}
              type="tel"
            />
            
            <button 
              onClick={savePhoneNumber} 
              disabled={loading}
              className="rounded-full bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:bg-blue-800 disabled:opacity-70"
            >
              {loading ? "Saving..." : "Save"}
            </button>
          </div>
        </div> */}

        <div />
      </section>
    </main>
  );
}
