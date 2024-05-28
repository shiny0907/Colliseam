"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { createClient } from "@/utils/supabase/server";

export async function login(formData: FormData) {
  const supabase = createClient();

  // type-casting here for convenience
  // in practice, you should validate your inputs
  const data = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  };

  const { error } = await supabase.auth.signInWithPassword(data);
  console.log(error?.message);

  if (error?.message && error?.message === "Invalid login credentials") {
    return error?.message;
  }

  revalidatePath("/home", "layout");
  redirect("/home");
}

export async function signup(formData: FormData) {
  const supabase = createClient();

  // type-casting here for convenience
  // in practice, you should validate your inputs
  const data = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  };
  console.log(data);

  const { error } = await supabase.auth.signUp(data);
  console.log("Error with sign up: " + error?.message, "Error code: " + error?.code);

  if (error) {
    redirect("/error");
  }

  revalidatePath("/auth/notification", "layout");
  redirect("/auth/notification");
}
