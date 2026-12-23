"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { createClient } from "@/utils/supabase/server";

export async function login(formData: FormData) {
  console.log("Login function called from action.ts");
  const supabase = await createClient();

  // type-casting here for convenience
  // in practice, you should validate your inputs
  const data = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  };
  console.log(`Attempting login for email: ${data.email.substring(0, 3)}...`);

  try {
    const { data: authData, error } = await supabase.auth.signInWithPassword(data);
    
    if (error) {
      console.log("Login error:", error.message);
      return error.message;
    }
    
    console.log("Login successful, user ID:", authData.user?.id);
    
    // Force a complete revalidation of all paths
    revalidatePath("/", "layout");
    
    // Make sure cookies are set properly
    const { data: sessionData } = await supabase.auth.getSession();
    console.log("Session after login:", sessionData.session ? "exists" : "does not exist");
    
    // Instead of using redirect, return a success indicator
    // The client will handle the redirection
    return null; // null indicates success
  } catch (e) {
    console.error("Unexpected error during login:", e);
    return "An unexpected error occurred";
  }
}

export async function signup(formData: FormData) {
  const supabase = await createClient();

  // type-casting here for convenience
  // in practice, you should validate your inputs
  const data = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  };

  const {
    data: { user },
    error,
  } = await supabase.auth.signUp({
    email: data.email,
    password: data.password,
    // options: {
    //   emailRedirectTo: `${process.env.NODE_ENV === "development" ? "http://localhost:3000" : "https://colliseam.com"}/accounts/setup`,
    // },
  });
  console.log("User ID:", user?.id);
  console.log("Error with sign up: " + error?.message, "Error code: " + error?.code);

  if (error) {
    redirect("/error");
  }

  revalidatePath("/confirmation", "layout");
  redirect(`/confirmation?message=${data.email}`);
}

export async function signInWithGoogle() {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      queryParams: {
        access_type: "offline",
        prompt: "consent",
      },
      redirectTo: `${process.env.NEXT_PUBLIC_BASE_URL}/auth/callback`,
    },
  });

  if (error) {
    console.error("Error signing in with Google:", error);
    redirect("/error");
  }

  // Redirect to the OAuth URL provided by Supabase
  redirect(data.url);
}

export async function signInWithGithub() {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "github",
    options: {
      redirectTo: `${process.env.NEXT_PUBLIC_BASE_URL}/auth/callback`,
    },
  });

  if (error) throw error;

  if (data.url) {
    redirect(data.url);
  }
}

export async function ResetPassword(email: string) {
  const supabase = await createClient();

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${process.env.NEXT_PUBLIC_BASE_URL}/reset`,
  });
  console.log("Password Reset email sent: ", email);
  // console.log(error?.message);

  if (error) {
    console.error("Error sending password reset email:", error.message);
    return error.message;
  }

  revalidatePath("/confirmation", "layout");
  redirect(`/confirmation?for=reset&message=${encodeURIComponent(email)}`);
}

export async function sendResetPassword(formData: FormData, searchParams: any) {
  const supabase = await createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (session) return redirect("/");

  const newPassword = formData.get("reset-password1") as string;
  const urlCode = searchParams.code;
  console.log(urlCode);

  if (urlCode) {
    const { error } = await supabase.auth.exchangeCodeForSession(urlCode);
    if (error) {
      return redirect(`/reset?message=Unable to reset Password. Link expired!`);
    }
  }

  const { data, error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) {
    console.error("Error resetting password:", error.message, "Code:", error.code);
    return redirect("/error");
  }

  if (data) {
    const { error } = await supabase.auth.signOut();
    revalidatePath("/login");
    return redirect("/login?reset=done");
  }
}
