import { NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/utils/supabase/middleware";
import { createClient } from "@/utils/supabase/server";

const protectedRoutes = ["/home", "/projects/create", "/projects", "/projects/[id]/edit", "/accounts/settings", "/accounts/logout"];

async function checkUserLoggedIn() {
    const supabase = createClient();
    const { data, error } = await supabase.auth.getUser();

    if (error) {
        console.error("Error getting user:", error);
        return false;
    }

    return !!data.user;
}

function isMobileDevice(userAgent) {
    const mobileRegex = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i;
    return mobileRegex.test(userAgent);
}

export async function middleware(request) {
    // Add a new header x-current-path which passes the path to downstream components
    let headers = new Headers(request.headers);
    headers.set("x-current-path", request.nextUrl.pathname);
    headers.set("x-current-searchparams", request.nextUrl.searchParams);
    console.log("Current Path", request.nextUrl.pathname);

    const userAgent = request.headers.get("user-agent") || "";
    if (isMobileDevice(userAgent) && !request.nextUrl.pathname.startsWith("/under-construction")) {
        return NextResponse.redirect(new URL("/under-construction", request.url));
    }
    // if (request.nextUrl.pathname.startsWith("/under-construction") && !isMobileDevice(userAgent)) {
    //   return NextResponse.redirect(new URL("/", request.url));
    // }

    const supabase = createClient();
    const userLoggedIn = await checkUserLoggedIn();
    let username = null;

    const isProtectedRoute = protectedRoutes.some((route) => request.nextUrl.pathname.startsWith(route));

    const {
        data: { user },
        error,
    } = await supabase.auth.getUser();
    if (user) {
        const { data: userData, error: userError } = await supabase.from("profiles").select("username").eq("id", user.id).single();
        if (userError) {
            console.error("Error getting user:", userError);
            return NextResponse.error();
        }
        username = userData.username;
        console.log("Found username is this: ", username);
    }

    if (isProtectedRoute && !userLoggedIn) {
        return NextResponse.redirect(new URL("/accounts/login", request.url));
    }

    if (request.nextUrl.pathname === "/" && userLoggedIn) {
        return NextResponse.redirect(new URL("/home", request.url));
    }

    if (userLoggedIn && request.nextUrl.pathname === "/accounts/login") {
        console.log("User is logged in and trying to go to /accounts/login. Redirecting to /home.");
        return NextResponse.redirect(new URL("/home", request.url));
    }

    if (!userLoggedIn && request.nextUrl.pathname === "/accounts/login") {
        return NextResponse.next();
    }

    if (userLoggedIn && request.nextUrl.pathname === "/accounts/signup") {
        return NextResponse.redirect(new URL("/home", request.url));
    }

    if (userLoggedIn && username !== "NULL" && request.nextUrl.pathname === "/accounts/setup") {
        console.log(`User has a username and is trying to go to /accounts/setup. Redirecting to /profile/${username}`);
        return NextResponse.redirect(new URL(`/profile/${username}`, request.url));
    }

    if (userLoggedIn && username === "NULL" && request.nextUrl.pathname.startsWith("/home")) {
        console.log(`User does not have a username and is trying to go to /home. Redirecting to /accounts/setup`);
        return NextResponse.redirect(new URL("/accounts/setup", request.url));
    }

    if (userLoggedIn && request.nextUrl.pathname === "/accounts/logout") {
        return NextResponse.redirect(new URL("/home", request.url));
    }

    if (!userLoggedIn && request.nextUrl.pathname.startsWith("/messages")) {
        return NextResponse.redirect(new URL("/accounts/login", request.url));
    }

    // if (request.nextUrl.pathname.startsWith("/api") && request.method === "GET") {
    //   return NextResponse.redirect(new URL("/home", request.url));
    // }

    return await updateSession(request), NextResponse.next({ headers });
}

export const config = {
    matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
