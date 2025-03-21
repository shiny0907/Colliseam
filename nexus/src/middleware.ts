import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { adminAuthMiddleware } from "./middleware/adminAuth";
import { updateSession } from "@/utils/supabase/middleware";

import { createClient } from "@/utils/supabase/server";

const protectedRoutes = ["/home", "/projects/create", "/projects/:projectId/:action", "/projects/:id/edit", "/settings", "/logout", "/seamai"];

async function checkUserLoggedIn(): Promise<boolean> {
  const supabase = createClient();
  const { data, error } = await supabase.auth.getUser();

  if (error) {
    console.error("Error getting user:", error);
    return false;
  }

  return !!data.user;
}

function isMobileDevice(userAgent: string): boolean {
  const mobileRegex = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i;
  return mobileRegex.test(userAgent);
}

// Helper function to add CORS headers to API responses
function addCorsHeaders(response: NextResponse) {
  // Allow requests from both www and non-www domains
  const requestOrigin = "https://www.colliseam.com";
  const allowedOrigins = [
    "https://www.colliseam.com",
    "https://colliseam.com",
    process.env.NEXT_PUBLIC_BASE_URL || "",
  ].filter(Boolean);
  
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
  
  // Add cache control headers
  response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
  response.headers.set("Pragma", "no-cache");
  response.headers.set("Expires", "0");
  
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
  if (pathname.includes("/api/") && !pathname.includes("/api/ai")) {
    // Get user subscription status for API routes
    const supabase = createClient();
    const {
      data: { user },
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

  // Admin routes protection
  if (pathname.startsWith("/admin")) {
    return adminAuthMiddleware(request);
  }

  // Mobile device redirection
  const userAgent = request.headers.get("user-agent") || "";
  if (isMobileDevice(userAgent) && !pathname.startsWith("/under-construction")) {
    return NextResponse.redirect(new URL("/under-construction", request.url));
  }

  const supabase = createClient();
  let userLoggedIn = await checkUserLoggedIn();
  let accountSetup: boolean = false;
  let userInProject: boolean = false;

  const isProtectedRoute = protectedRoutes.some((route) => {
    const routeRegex = new RegExp(`^${route.replace(/:[^/]+/g, "([^/]+)")}$`);
    return routeRegex.test(pathname);
  });

  // Get user data
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (user) {
    const { data: userData, error: userError } = await supabase.from("profiles").select("setup").eq("id", user.id).single();

    if (userError) {
      console.error("Error getting user:", userError);
      return NextResponse.error();
    }
    accountSetup = userData.setup;
    headers.set("x-userdata-info", user?.id);
  }

  // Protected route checks
  if (isProtectedRoute && !userLoggedIn) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (pathname.includes("/project/")) {
    const projectName = pathname.split("/project/")[1]?.split("/")[0];
    console.log("Project name (middleware): ", projectName);

    // Only check membership for protected project routes (not the main project page)
    const isProtectedProjectRoute = pathname.split(`/project/${projectName}/`)[1] !== undefined;

    if (projectName && user && isProtectedProjectRoute) {
      const { data: memberData } = await supabase
        .from("project_members")
        .select("user_id")
        .eq("project_name", projectName)
        .eq("user_id", user.id)
        .single();
      console.log("Member data (middleware): ", memberData);
      userInProject = !!memberData;

      if (!userInProject) {
        // Redirect to main project page if trying to access protected routes
        return NextResponse.redirect(new URL(`/project/${projectName}`, request.url));
      }
    }
  }

  // Route-specific redirections
  if (pathname === "/" && userLoggedIn) {
    return NextResponse.redirect(new URL("/home", request.url));
  }

  if (userLoggedIn && pathname === "/login") {
    return NextResponse.redirect(new URL("/home", request.url));
  }

  if (!userLoggedIn && pathname === "/login") {
    return NextResponse.next();
  }

  if (userLoggedIn && pathname === "/accounts/signup") {
    return NextResponse.redirect(new URL("/home", request.url));
  }

  if (userLoggedIn && !accountSetup) {
    return NextResponse.redirect(new URL("/setup", request.url));
  }

  if (userLoggedIn && pathname === "/accounts/logout") {
    return NextResponse.redirect(new URL("/home", request.url));
  }

  if (!userLoggedIn && pathname.startsWith("/messages")) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Add headers to the response
  const response = NextResponse.next({
    request: {
      headers,
    },
  });

  // Copy headers to the response
  headers.forEach((value, key) => {
    response.headers.set(key, value);
  });

  return await updateSession(request), response;
}

export const config = {
  matcher: [
    // "/api/user_id",
    "/api/github/:path*",
    "/(api|trpc)(.*)",
    "/seamai/:path*",
    // Admin routes
    "/admin/:path*",
    // Auth routes
    "/accounts/:path*",
    // Protected routes
    "/home/:path*",
    "/project/:path*",
    "/messages/:path*",
    "/profile/:path*",
    // Root route
    "/",
    "/setup",
  ],
};
