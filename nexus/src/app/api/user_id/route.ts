import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createRouteHandlerClient } from "@supabase/auth-helpers-nextjs";
import { createClient } from "@/utils/supabase/server";

export async function GET(req: NextRequest) {
  try {
    // Get headers from the request object directly
    const headersList = req.headers;
    console.log("Headers:", headersList);

    // Initialize Supabase client with cookies
    console.log("Cookies:", await cookies());

    const supabase = await createClient();
    const { data, error } = await supabase.auth.getUser();
    if (data) {
      console.log("User data:", data);
    }
    console.log("Error:", error);
    // const supabase = createRouteHandlerClient({ cookies });

    // // Get the user's session
    // const {
    //   data: { session },
    // } = await supabase.auth.getSession();

    // if (!session) {
    //   return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    // }

    // console.log("Session:", session);

    // Get user data from the session
    // const { user } = session;

    // Return the user ID
    return NextResponse.json({ cookies: await cookies(), user: data }, { status: 200 });
  } catch (error) {
    console.error("Error fetching user data:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
