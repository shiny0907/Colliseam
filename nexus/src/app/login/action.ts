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
  // console.log(data);

  const { error } = await supabase.auth.signUp(data);
  console.log("Error with sign up: " + error?.message, "Error code: " + error?.code);

  if (error) {
    redirect("/error");
  }

  revalidatePath("/confirmation", "layout");
  redirect("/confirmation");
}

export async function signInWithGoogle() {
  const supabase = createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      queryParams: {
        access_type: "offline",
        prompt: "consent",
      },
      redirectTo: `${process.env.NEXT_PUBLIC_BASE_URL}/auth/callback`, // Callback route
    },
  });

  if (error) {
    console.log(error);
    redirect("/error");
  }
  redirect(data.url);
}

export async function signInWithGithub() {
  const supabase = createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'github',
    options: {
      redirectTo: `${process.env.NEXT_PUBLIC_BASE_URL}/auth/callback`, // Callback route
    },
  });

  if (error) {
    console.log(error);
    redirect("/error");
  }
  redirect(data.url);
}


export async function ResetPassword(email: string) {
  const supabase = createClient();

  const { error } = await supabase.auth.resetPasswordForEmail(email);
  console.log("Password Reset",email);
  // console.log(error?.message);

  if (error?.message && error?.message === "Invalid login credentials") {
    return error?.message;
  }

  revalidatePath("/confirmation", "layout");
  redirect("/confirmation");
}