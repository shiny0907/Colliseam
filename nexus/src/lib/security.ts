import { createClient } from "@/utils/supabase/server";
import { SupabaseClient } from "@supabase/supabase-js";

export async function validateAdminAccess(userId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase.from("users").select("role_id").eq("id", userId).single();
  console.log("User validation data", data, error);

  if (error || data?.role_id !== "admin") {
    throw new Error("Unauthorized access");
  }
  console.log("User is authenticated!");

  return true;
}

export async function validateUserPermissions(userId: string, requiredPermissions: string[]) {
  const supabase = await createClient();

  const { data: userData, error: userError } = await supabase.from("users").select("role_id").eq("id", userId).single();

  if (userError || !userData?.role_id) {
    throw new Error("User not found");
  }

  const { data: roleData, error: roleError } = await supabase.from("roles").select("permissions").eq("id", userData.role_id).single();

  if (roleError || !roleData?.permissions) {
    throw new Error("Role not found");
  }

  const hasAllPermissions = requiredPermissions.every(
    // @ts-expect-error
    (permission) => roleData.permissions?.includes(permission) || roleData.permissions?.includes("*"),
  );

  if (!hasAllPermissions) {
    throw new Error("Insufficient permissions");
  }

  return true;
}

export function sanitizeInput(input: string): string {
  return input
    .replace(/[<>]/g, "") // Remove < and >
    .replace(/javascript:/gi, "") // Remove javascript: protocol
    .replace(/on\w+=/gi, "") // Remove event handlers
    .trim();
}

export function validateEmail(email: string): boolean {
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email);
}

export function validatePassword(password: string): {
  isValid: boolean;
  message?: string;
} {
  if (password.length < 8) {
    return { isValid: false, message: "Password must be at least 8 characters long" };
  }

  if (!/[A-Z]/.test(password)) {
    return { isValid: false, message: "Password must contain at least one uppercase letter" };
  }

  if (!/[a-z]/.test(password)) {
    return { isValid: false, message: "Password must contain at least one lowercase letter" };
  }

  if (!/[0-9]/.test(password)) {
    return { isValid: false, message: "Password must contain at least one number" };
  }

  if (!/[!@#$%^&*]/.test(password)) {
    return {
      isValid: false,
      message: "Password must contain at least one special character (!@#$%^&*)",
    };
  }

  return { isValid: true };
}

export async function logAdminAction(userId: string, action: string, details: any) {
  const supabase: SupabaseClient = await createClient();

  await supabase.from("admin_logs").insert({
    user_id: userId,
    action,
    details,
    ip_address: "", // This should be filled by the middleware
    user_agent: "", // This should be filled by the middleware
  });
}
