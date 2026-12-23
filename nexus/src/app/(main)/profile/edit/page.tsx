import { redirect } from "next/navigation";

// Editing your profile lives in Settings now
export default function EditProfile() {
  redirect("/settings/profile");
}
