"use client";
import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import Avatar from "./components/Avatar";

export default function AccountForm({ user }) {
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  const [fullname, setFullname] = useState(null);
  const [username, setUsername] = useState(null);
  const [website, setWebsite] = useState(null);
  const [avatar_url, setAvatarUrl] = useState(null);
  const [errorr, setErrorr] = useState("No error");

  const getProfile = useCallback(async () => {
    try {
      setLoading(true);

      const { data, error, status } = await supabase.from("profiles").select(`full_name, username, website, avatar_url`).eq("id", user?.id).single();

      if (error && status !== 406) {
        throw error;
      }

      if (data) {
        setFullname(data.full_name);
        setUsername(data.username);
        setWebsite(data.website);
        setAvatarUrl(data.avatar_url);
      }
    } catch (error) {
      alert("Error loading user data!");
      alert("Error: " + error.message);
    } finally {
      setLoading(false);
    }
  }, [user, supabase]);

  useEffect(() => {
    getProfile();
  }, [user, getProfile]);

  async function updateProfile({ username, website, avatar_url }) {
    try {
      setLoading(true);

      const { error } = await supabase.from("profiles").upsert({
        id: user?.id,
        full_name: fullname,
        username,
        website,
        avatar_url,
        updated_at: new Date().toISOString(),
      });
      if (error) throw error;
      alert("Profile updated!");
    } catch (error) {
      // alert('User ID: ' + user?.id)
      alert("Error updating the data!");
      alert("Error: " + error.message);
      setErrorr(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex grow flex-col border border-red-500 p-5">
      <div className="flex gap-12">
        <div className="w-max">
          <Avatar
            uid={user?.id ?? null}
            url={avatar_url}
            size={150}
            onUpload={(url) => {
              setAvatarUrl(url);
              updateProfile({ fullname, username, website, avatar_url: url });
            }}
          />
        </div>

        <div className="flex flex-col items-center space-y-4 rounded-xl border-2 p-2">
          <div>
            <label htmlFor="email">Email: </label>
            <input id="email" type="text" value={user?.email} disabled className="w-max rounded-md border border-blue-300 bg-none p-1 outline-none" />
          </div>
          <div>
            <label htmlFor="fullName">Full Name: </label>
            <input
              id="fullName"
              type="text"
              value={fullname || ""}
              onChange={(e) => setFullname(e.target.value)}
              className="border-gray-200 w-40 rounded-md border p-1 outline-none"
            />
          </div>
          <div>
            <label htmlFor="username">Username: </label>
            <input
              id="username"
              type="text"
              value={username || ""}
              onChange={(e) => setUsername(e.target.value)}
              className="border-gray-200 w-40 rounded-md border p-1 outline-none"
            />
          </div>
          <div>
            <label htmlFor="website">Website: </label>
            <input
              id="website"
              type="url"
              value={website || ""}
              onChange={(e) => setWebsite(e.target.value)}
              className="border-gray-200 w-40 rounded-md border p-1 outline-none"
            />
          </div>
          <div>
            <button
              className="button primary bg-gray-200 mb-4 block rounded-lg px-4 py-2 text-sm"
              onClick={() => updateProfile({ fullname, username, website, avatar_url })}
              disabled={loading}
            >
              {loading ? "Loading ..." : "Update Profile"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
