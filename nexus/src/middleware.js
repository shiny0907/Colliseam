import { NextRequest } from "next/server";
import { NextResponse } from "next/server";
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

async function getUID(username) {
  const supabase = createClient();
  const { data, error } = await supabase.from("profiles").select("id").eq("username", username).single();
  if (error) {
    console.error("Error getting user:", error);
    return false;
  }
  return data.id;
}

export async function middleware(request) {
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
 
  // let uidd = await getUID(request.nextUrl.pathname.split("/")[3]);
  // console.log("UID is: ", uidd);

  // if (!userLoggedIn && request.nextUrl.pathname.startsWith("/messages/u")) {
  //   return NextResponse.redirect(new URL("/accounts/login", request.url));
  // }

  // if (userLoggedIn && request.nextUrl.pathname.startsWith("/messages/u")) {
  //   const { data: messageList, error: messageListError } = await supabase.from("messages_list").select("*").eq("id", user.id);
  //   if (messageListError) {
  //     console.error("Error getting message list:", messageListError);
  //     return NextResponse.error();
  //   }

  //   if (userLoggedIn && request.nextUrl.pathname.startsWith("/messages/u")) {
  //     if (messageList.length === 0) {
  //       console.log("User is logged in but has no messages. Redirecting to /messages");
  //       return NextResponse.redirect(new URL(`/messages`, request.url));
  //     } else {
  //       let unauthorizedAccess = false;
  //       messageList.forEach((message) => {
  //         if (uidd !== message.recipient_id || user.id !== message.id) {
  //           unauthorizedAccess = true;
  //         }
  //       });
  //       if (unauthorizedAccess) {
  //         console.log("User is trying to access a message that does not belong to them. Redirecting to /messages");
  //         return NextResponse.redirect(new URL("/messages", request.url));
  //       }
  //     }
  //   }
  // }

  if (request.nextUrl.pathname.startsWith("/api") && request.method === "GET") {
    return NextResponse.redirect(new URL("/home", request.url));
  }

  return await updateSession(request);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
