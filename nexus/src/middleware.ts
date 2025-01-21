import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { adminAuthMiddleware } from "./middleware/adminAuth";
import { createClient } from "@/utils/supabase/server";

const protectedRoutes = ["/home", "/projects/create", "/projects", "/projects/[id]/edit", "/accounts/settings", "/accounts/logout"];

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

export async function middleware(request: NextRequest) {
    // Skip middleware for static files and images
    const { pathname } = request.nextUrl;
    if (
        pathname.startsWith('/_next/') ||
        pathname.startsWith('/static/') ||
        pathname.includes('/api/') ||
        pathname.match(/\.(svg|png|jpg|jpeg|gif|webp|ico)$/)
    ) {
        return NextResponse.next();
    }

    // Admin routes protection
    if (pathname.startsWith("/admin")) {
        return adminAuthMiddleware(request);
    }

    // Add a new header x-current-path which passes the path to downstream components
    const headers = new Headers(request.headers);
    headers.set("x-current-path", pathname);
    headers.set("x-current-searchparams", request.nextUrl.searchParams.toString());

    // Mobile device redirection
    const userAgent = request.headers.get("user-agent") || "";
    if (isMobileDevice(userAgent) && !pathname.startsWith("/under-construction")) {
        return NextResponse.redirect(new URL("/under-construction", request.url));
    }

    const supabase = createClient();
    const userLoggedIn = await checkUserLoggedIn();
    let username: string | null = null;

    const isProtectedRoute = protectedRoutes.some((route) => pathname.startsWith(route));

    // Get user data
    const {
        data: { user },
        error,
    } = await supabase.auth.getUser();

    if (user) {
        const { data: userData, error: userError } = await supabase
            .from("profiles")
            .select("username")
            .eq("id", user.id)
            .single();

        if (userError) {
            console.error("Error getting user:", userError);
            return NextResponse.error();
        }
        username = userData.username;
    }

    // Protected route checks
    if (isProtectedRoute && !userLoggedIn) {
        return NextResponse.redirect(new URL("/accounts/login", request.url));
    }

    // Route-specific redirections
    if (pathname === "/" && userLoggedIn) {
        return NextResponse.redirect(new URL("/home", request.url));
    }

    if (userLoggedIn && pathname === "/accounts/login") {
        return NextResponse.redirect(new URL("/home", request.url));
    }

    if (!userLoggedIn && pathname === "/accounts/login") {
        return NextResponse.next();
    }

    if (userLoggedIn && pathname === "/accounts/signup") {
        return NextResponse.redirect(new URL("/home", request.url));
    }

    if (userLoggedIn && username !== "NULL" && pathname === "/accounts/setup") {
        return NextResponse.redirect(new URL(`/profile/${username}`, request.url));
    }

    if (userLoggedIn && username === "NULL" && pathname.startsWith("/home")) {
        return NextResponse.redirect(new URL("/accounts/setup", request.url));
    }

    if (userLoggedIn && pathname === "/accounts/logout") {
        return NextResponse.redirect(new URL("/home", request.url));
    }

    if (!userLoggedIn && pathname.startsWith("/messages")) {
        return NextResponse.redirect(new URL("/accounts/login", request.url));
    }

    // Add headers to the response
    const response = NextResponse.next({
        request: {
            headers,
        },
    });

    return response;
}

export const config = {
    matcher: [
        // Admin routes
        '/admin/:path*',
        // Auth routes
        '/accounts/:path*',
        // Protected routes
        '/home/:path*',
        '/projects/:path*',
        '/messages/:path*',
        '/profile/:path*',
        // Root route
        '/',
    ],
};
