import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { cookies } from "next/headers";

export async function adminAuthMiddleware(request: NextRequest) {
  try {
    // Bypass auth check in development
    if (process.env.VERCEL_ENV === "development") {
      return NextResponse.next();
    }

    const supabase = createClient();

    const {
      data: { session },
    } = await supabase.auth.getSession();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!session) {
      return NextResponse.redirect(new URL("accounts/login", request.url));
    }

    // Check if user has admin role
    const { data: userData, error } = await supabase
      .from("users")
      .select("role_id")
      .eq("id", user!.id)
      .single();

    if (error || userData?.role_id !== "admin") {
      return NextResponse.redirect(new URL("/home", request.url));
    }

    // Add security headers
    const response = NextResponse.next();
    response.headers.set("X-Frame-Options", "DENY");
    response.headers.set("X-Content-Type-Options", "nosniff");
    response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");

    // Set different CSP for development and production
    const cspDirectives = [
      // Base policies
      "default-src 'self'",
      
      // Specific script policies
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
      "script-src-elem 'self' 'unsafe-inline' https://*.vercel-scripts.com",
      
      // Style and font policies
      "style-src 'self' 'unsafe-inline'",
      "font-src 'self' data: https://fonts.gstatic.com",
      
      // Connection policies
      "connect-src 'self' https://*.supabase.co",
      
      // Media policies
      "img-src 'self' data: blob: https://*.supabase.co",
      "frame-src 'self'",
      "media-src 'self'"
    ];

    // Add development-specific policies
    if (process.env.VERCEL_ENV !== "production") {
      cspDirectives.push(
        "connect-src 'self' https://*.supabase.co https://va.vercel-scripts.com ws://localhost:*",
        "script-src-elem 'self' 'unsafe-inline' https://*.vercel-scripts.com http://localhost:*"
      );
    }

    response.headers.set(
      "Content-Security-Policy",
      cspDirectives.join('; ')
    );

    response.headers.set("X-XSS-Protection", "1; mode=block");
    response.headers.set(
      "Strict-Transport-Security",
      "max-age=31536000; includeSubDomains"
    );
    response.headers.set("Permissions-Policy", "geolocation=()");

    return response;
  } catch (error) {
    console.error("Admin middleware error:", error);
    return NextResponse.redirect(new URL("accounts/login", request.url));
  }
}
