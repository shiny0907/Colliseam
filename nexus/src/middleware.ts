import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { updateSession } from "@/utils/supabase/middleware";

import { createClient } from "@/utils/supabase/server";

import { profileExists } from "@/lib/api/user/profile";

function isMobileDevice(userAgent: string): boolean {
  const mobileRegex = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i;
  return mobileRegex.test(userAgent);
}

// Helper function to add CORS headers to API responses
function addCorsHeaders(response: NextResponse) {
  // Allow requests from both www and non-www domains
  const requestOrigin = "https://www.colliseam.com";
  const allowedOrigins = ["https://www.colliseam.com", "https://colliseam.com", process.env.NEXT_PUBLIC_BASE_URL || ""].filter(Boolean);

  // Check if the request origin is in our allowed list
  if (allowedOrigins.includes(requestOrigin)) {
    response.headers.set("Access-Control-Allow-Origin", requestOrigin);
  } else {
    // Default to www domain if we can't determine the origin
    response.headers.set("Access-Control-Allow-Origin", "https://www.colliseam.com");
  }

  response.headers.set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  response.headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With, X-User-Subscription");
  response.headers.set("Access-Control-Allow-Credentials", "true");
  response.headers.set("Access-Control-Max-Age", "86400"); // 24 hours

  return response;
}

export async function middleware(request: NextRequest) {
  console.log("Middleware running for path:", request.nextUrl.pathname);

  // Add global headers at the start
  let headers = new Headers(request.headers);
  headers.set("x-current-path", request.nextUrl.pathname);
  headers.set("x-current-searchparams", request.nextUrl.searchParams as any);

  console.log("Current Path", request.nextUrl.pathname);

  // Handle CORS for API routes
  const { pathname } = request.nextUrl;

  // Special handling for login POST requests - bypass middleware for login redirects
  if (pathname === "/login" && request.method === "POST") {
    console.log("Login POST request detected, bypassing middleware checks");
    return NextResponse.next();
  }

  if (pathname.includes("/api/") && !pathname.includes("/api/ai")) {
    // Get user subscription status for API routes
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    let userSubscription = "free";

    if (user) {
      try {
        const { data: subscriptions } = await supabase.from("subscriptions").select("tier").eq("user_id", user.id).single();

        const subscriptionData = subscriptions as { tier?: string } | null;
        if (subscriptionData && subscriptionData.tier) {
          userSubscription = subscriptionData.tier;
        }
      } catch (error) {
        console.error("Error fetching user subscription:", error);
      }
    }

    // Handle preflight requests
    if (request.method === "OPTIONS") {
      const response = new NextResponse(null, { status: 204 });
      response.headers.set("X-User-Subscription", userSubscription);
      return addCorsHeaders(response);
    }

    // For actual API requests, continue but add CORS headers and subscription info to the response
    const response = NextResponse.next();
    response.headers.set("X-User-Subscription", userSubscription);
    return addCorsHeaders(response);
  }

  if (pathname.startsWith("/api/github")) {
    if (request.method === "OPTIONS") {
      const response = new NextResponse(null, { status: 204 });
      return addCorsHeaders(response);
    }

    // For actual API requests, continue but add CORS headers
    const response = NextResponse.next();
    return addCorsHeaders(response);
  }

  // Skip middleware for static files and images
  if (pathname.startsWith("/_next/") || pathname.startsWith("/static/") || pathname.match(/\.(svg|png|jpg|jpeg|gif|webp|ico)$/)) {
    return NextResponse.next();
  }

  // Mobile device redirection
  const userAgent = request.headers.get("user-agent") || "";
  if (isMobileDevice(userAgent) && !pathname.startsWith("/under-construction")) {
    return NextResponse.redirect(new URL("/under-construction", request.url));
  }

  // Get user data
  const supabase = await createClient();
  let userLoggedIn = false;
  let accountSetup: boolean = false;
  let userInProject: boolean = false;

  try {
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error) {
      console.error("Error getting user:", error);
      userLoggedIn = false;
    } else {
      userLoggedIn = !!user;
      console.log("User authentication status:", userLoggedIn ? "Logged in" : "Not logged in");

      if (user) {
        const { data: userData, error: userError } = await supabase.from("profiles").select("setup").eq("id", user.id).single();

        if (userError) {
          console.error("Error fetching user profile:", userError);
        } else if (userData) {
          accountSetup = userData.setup;
        }

        // Set user info in headers
        headers.set("x-userdata-info", user.id);
      }
    }
  } catch (error) {
    console.error("Error in middleware authentication check:", error);
    userLoggedIn = false;
  }

  if (pathname === "/") {
    if (userLoggedIn) {
      return NextResponse.redirect(new URL("/home", request.url));
    } else {
      return NextResponse.next();
    }
  }

  // Handle authentication redirects
  if (pathname === "/login" || pathname === "/signup") {
    if (userLoggedIn) {
      console.log("User already logged in, redirecting from auth page to home");
      return NextResponse.redirect(new URL("/home", request.url));
    }
  } else if (isProtectedRoute(pathname)) {
    if (!userLoggedIn) {
      console.log("Protected route access attempted without login, redirecting to login");
      return NextResponse.redirect(new URL("/login", request.url));
    }

    // Check if account is set up for routes that require it
    if (pathname !== "/setup" && !accountSetup) {
      console.log("Account not set up, redirecting to setup");
      return NextResponse.redirect(new URL("/setup", request.url));
    }
  }

  if (pathname === "/profile/undefined") {
    if (userLoggedIn && accountSetup) {
      return NextResponse.redirect(new URL("/_error", request.url));
    }
  } else if (pathname.startsWith("/profile/")) {
    const profileUsername = pathname.split("/")[2];
    // Only redirect if the profile doesn't exist
    // We'll let the page component handle the proper rendering
    console.log("Checking if profile exists:", profileUsername);
    // No need to redirect here - let the page component handle non-existent profiles
  }

  // if(pathname.startsWith("/project") && !pathname.startsWith("/projects/quickfind")) {
  //   return NextResponse.redirect(new URL("/coming_soon/projects", request.url));
  // }

  if (userLoggedIn && accountSetup && pathname === "/setup") {
    return NextResponse.redirect(new URL("/home", request.url));
  }

  // Create the response with the modified headers
  const response = NextResponse.next({
    request: {
      headers,
    },
  });

  return await updateSession(request), response;
}

// Helper function to check if a path matches protected routes
function isProtectedRoute(pathname: string): boolean {
  const protectedPatterns = [
    /^\/home(\/.*)?$/,
    /^\/project(\/.*)?$/,
    /^\/profile(\/.*)?$/, // Uncommented profile route
    /^\/messages(\/.*)?$/,
    /^\/setup$/,
    /^\/?$/,
  ];

  return protectedPatterns.some((pattern) => pattern.test(pathname));
}

export const config = {
  matcher: [
    "/signup",
    "/login",
    "/setup",
    "/home/:path*",
    "/project/:path*",
    "/projects/:path*",
    "/profile/:path*", // Uncommented the profile path
    "/messages/:path*",
    "/api/github/:path*",
    "/(api|trpc)(.*)",
    "/", // Include root path
  ],
};
