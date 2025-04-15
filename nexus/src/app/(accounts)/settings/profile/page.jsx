"use client";

import CustomInput from "../components/CustomInput";
import { useRef, useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { getProfile, updateProfile, updateProfileAvatar, updateProfileBanner } from "@/lib/api/user/profile";
import { toast } from "sonner";

export default function ProfileSettings() {
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState(null);

  // Form fields
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [profession, setProfession] = useState("");
  const [yearsExperience, setYearsExperience] = useState("");
  const [biography, setBiography] = useState("");
  const [avatar, setAvatar] = useState(null);
  const [avatarUrl, setAvatarUrl] = useState(null);
  const [banner, setBanner] = useState(null);
  const [bannerUrl, setBannerUrl] = useState(null);

  // Debounce timers
  const displayNameTimerRef = useRef(null);
  const professionTimerRef = useRef(null);
  const yearsExperienceTimerRef = useRef(null);
  const biographyTimerRef = useRef(null);

  const avatarEntry = useRef(null);
  const bannerEntry = useRef(null);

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

      const profile = await getProfile(user?.id);
      if (!profile) {
        throw new Error("Profile not found");
      }
      console.log("Profile:", profile);

      // Set form values from profile
      setUsername(profile.username || "");
      setDisplayName(profile.display_name || "");
      setProfession(profile.profession || "");
      setYearsExperience(profile.years_experience || "");
      setBiography(profile.aboutme.bio || "");

      // Handle avatar URL
      if (profile.avatar_url) {
        const avatarUrlFull = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/avatars/${profile.avatar_url}`;
        setAvatarUrl(avatarUrlFull);
      }

      // Handle banner URL
      if (profile.banner_url) {
        const bannerUrlFull = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/banners/${profile.banner_url}`;
        setBannerUrl(bannerUrlFull);
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
      toast.error("Failed to load profile");
    } finally {
      setLoading(false);
    }
  }

  // Upload avatar and update profile
  async function handleAvatarUpdate(file) {
    if (!file || !userId) return;

    try {
      setLoading(true);
      const filePath = await updateProfileAvatar(userId, file);

      if (filePath) {
        await updateProfile(userId, {
          avatar_url: filePath,
          updated_at: new Date().toISOString(),
        });

        // Update the avatar URL display
        const newAvatarUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/avatars/${filePath}`;
        setAvatarUrl(newAvatarUrl);

        toast.success("Profile picture updated successfully");
      }
    } catch (error) {
      console.error("Error updating avatar:", error);
      toast.error("Failed to update profile picture");
    } finally {
      setLoading(false);
    }
  }

  // Upload banner and update profile
  async function handleBannerUpdate(file) {
    if (!file || !userId) return;

    try {
      setLoading(true);
      // Upload banner to storage
      const filePath = await updateProfileBanner(userId, file);

      if (filePath) {
        await updateProfile(userId, {
          banner_url: filePath,
          updated_at: new Date().toISOString(),
        });

        // Update the banner URL display
        const newBannerUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/banners/${filePath}`;
        setBannerUrl(newBannerUrl);

        toast.success("Banner updated successfully");
      }
    } catch (error) {
      console.error("Error updating banner:", error);
      toast.error("Failed to update banner");
    } finally {
      setLoading(false);
    }
  }

  function newAvatarEntry() {
    const selectedFile = avatarEntry.current.files[0];
    setAvatar(selectedFile);
    handleAvatarUpdate(selectedFile);
  }

  function newBannerEntry() {
    const selectedFile = bannerEntry.current.files[0];
    setBanner(selectedFile);
    handleBannerUpdate(selectedFile);
  }

  // Debounced update functions
  function handleUpdateDisplayName(newValue) {
    setDisplayName(newValue);

    // Clear existing timer
    if (displayNameTimerRef.current) {
      clearTimeout(displayNameTimerRef.current);
    }

    // Set new timer
    if (userId) {
      displayNameTimerRef.current = setTimeout(async () => {
        try {
          await updateProfile(userId, {
            display_name: newValue,
            updated_at: new Date().toISOString(),
          });
          toast.success("Display name updated");
        } catch (error) {
          console.error("Error updating display name:", error);
          toast.error("Failed to update display name");
        }
        displayNameTimerRef.current = null;
      }, 1000);
    }
  }

  function handleUpdateProfession(newValue) {
    setProfession(newValue);

    // Clear existing timer
    if (professionTimerRef.current) {
      clearTimeout(professionTimerRef.current);
    }

    // Set new timer
    if (userId) {
      professionTimerRef.current = setTimeout(async () => {
        try {
          await updateProfile(userId, {
            profession: newValue,
            updated_at: new Date().toISOString(),
          });
          toast.success("Profession updated");
        } catch (error) {
          console.error("Error updating profession:", error);
          toast.error("Failed to update profession");
        }
        professionTimerRef.current = null;
      }, 1000);
    }
  }

  function handleUpdateYearsExperience(newValue) {
    setYearsExperience(newValue);

    // Clear existing timer
    if (yearsExperienceTimerRef.current) {
      clearTimeout(yearsExperienceTimerRef.current);
    }

    // Set new timer
    if (userId) {
      yearsExperienceTimerRef.current = setTimeout(async () => {
        try {
          await updateProfile(userId, {
            years_experience: newValue,
            updated_at: new Date().toISOString(),
          });
          toast.success("Years of experience updated");
        } catch (error) {
          console.error("Error updating years of experience:", error);
          toast.error("Failed to update years of experience");
        }
        yearsExperienceTimerRef.current = null;
      }, 1000);
    }
  }

  function handleUpdateBiography(newValue) {
    setBiography(newValue);

    // Clear existing timer
    if (biographyTimerRef.current) {
      clearTimeout(biographyTimerRef.current);
    }

    // Set new timer
    if (userId) {
      biographyTimerRef.current = setTimeout(async () => {
        try {
          await updateProfile(userId, {
            biography: newValue,
            updated_at: new Date().toISOString(),
          });
          toast.success("Biography updated");
        } catch (error) {
          console.error("Error updating biography:", error);
          toast.error("Failed to update biography");
        }
        biographyTimerRef.current = null;
      }, 1000);
    }
  }

  // Clean up timers when component unmounts
  useEffect(() => {
    return () => {
      if (displayNameTimerRef.current) clearTimeout(displayNameTimerRef.current);
      if (professionTimerRef.current) clearTimeout(professionTimerRef.current);
      if (yearsExperienceTimerRef.current) clearTimeout(yearsExperienceTimerRef.current);
      if (biographyTimerRef.current) clearTimeout(biographyTimerRef.current);
    };
  }, []);

  // Fetch profile data on component mount
  useEffect(() => {
    fetchProfile();
  }, []);

  return (
    <main className="flex-1">
      <nav className="sticky top-0 z-50 flex h-[69px] items-center border-b border-blackLight bg-black px-5">
        <h2 className="text-xl font-bold">Profile</h2>
      </nav>

      <section style={{ height: "calc(100vh - 70px)" }} className="scrollbar-thin flex flex-col gap-12 overflow-y-scroll px-5 pt-5">
        <CustomInput title={"Profile Picture"} desc={"Profile Picture that appears on your profile"}>
          <label className="group relative size-32 cursor-pointer overflow-hidden rounded-full bg-blackLight">
            {/* Avatar on hover edit button */}
            <div className="pointer-events-none absolute left-0 top-0 z-20 flex size-32 items-center justify-center bg-black/50 opacity-0 duration-300 group-hover:opacity-100">
              <svg className="stroke-white" width="26" height="26" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M20.173 10.4274L25.573 15.8274M6.6731 29.3274L13.2221 28.0078C13.5697 27.9378 13.889 27.7666 14.1397 27.5157L28.8002 12.8472C29.5031 12.1439 29.5026 11.0039 28.7991 10.3012L25.6935 7.1991C24.9903 6.49669 23.8509 6.49717 23.1483 7.20016L8.48624 21.8702C8.23602 22.1206 8.06517 22.4392 7.99505 22.7861L6.6731 29.3274Z"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            {/* Avatar */}
            {avatar && typeof avatar === "object" ? (
              <img
                src={URL.createObjectURL(avatar)}
                alt="Avatar"
                className="absolute left-0 top-0 z-10 size-32 rounded-full object-cover"
                onLoad={() => URL.revokeObjectURL(URL.createObjectURL(avatar))}
              />
            ) : avatarUrl ? (
              <img src={avatarUrl} alt="Avatar" className="absolute left-0 top-0 z-10 size-32 rounded-full object-cover" />
            ) : null}
            <input name="avatar" type="file" ref={avatarEntry} className="hidden" onChange={newAvatarEntry} accept="image/*" />
          </label>
          {loading && <p className="mt-2 text-sm text-blue-400">Uploading profile picture...</p>}
        </CustomInput>

        <CustomInput title={"Banner"} desc={"Banner that appears on your profile"}>
          <label className="group relative h-36 w-96 cursor-pointer overflow-hidden rounded-xl bg-blackLight">
            {/* Banner on hover edit button */}
            <div className="pointer-events-none absolute left-0 top-0 z-20 flex h-full w-full items-center justify-center bg-black/50 opacity-0 duration-300 group-hover:opacity-100">
              <svg className="stroke-white" width="26" height="26" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M20.173 10.4274L25.573 15.8274M6.6731 29.3274L13.2221 28.0078C13.5697 27.9378 13.889 27.7666 14.1397 27.5157L28.8002 12.8472C29.5031 12.1439 29.5026 11.0039 28.7991 10.3012L25.6935 7.1991C24.9903 6.49669 23.8509 6.49717 23.1483 7.20016L8.48624 21.8702C8.23602 22.1206 8.06517 22.4392 7.99505 22.7861L6.6731 29.3274Z"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            {/* Banner */}
            {banner && typeof banner === "object" ? (
              <img
                src={URL.createObjectURL(banner)}
                alt="Banner"
                className="absolute left-0 top-0 z-10 h-full w-full object-cover"
                onLoad={() => URL.revokeObjectURL(URL.createObjectURL(banner))}
              />
            ) : bannerUrl ? (
              <img src={bannerUrl} alt="Banner" className="absolute left-0 top-0 z-10 h-full w-full object-cover" />
            ) : null}
            <input name="banner" type="file" ref={bannerEntry} className="hidden" onChange={newBannerEntry} accept="image/*" />
          </label>
          {loading && <p className="mt-2 text-sm text-blue-400">Uploading banner...</p>}
        </CustomInput>

        <CustomInput
          readOnly
          title={"Username"}
          desc={"Cannot be changed \n (Pay to change)"}
          value={username}
          setValue={setUsername}
          edit={<p className="p-1 text-sm text-white/50">{"(Pay To Change)"}</p>}
        />

        <CustomInput title={"Display Name"} desc={"Name that appears on your profile"} value={displayName} setValue={handleUpdateDisplayName} />

        <CustomInput title={"Profession"} desc={"Your current profession"} value={profession} setValue={handleUpdateProfession} />

        <CustomInput
          title={"Years of Experience"}
          desc={"Your years of Experience of this Profession"}
          value={yearsExperience}
          setValue={handleUpdateYearsExperience}
          type="number"
        />

        <CustomInput
          isTextarea
          title={"Biography"}
          desc={"Biography that appears on your profile"}
          value={biography}
          setValue={handleUpdateBiography}
        />

        <div />
      </section>
    </main>
  );
}
