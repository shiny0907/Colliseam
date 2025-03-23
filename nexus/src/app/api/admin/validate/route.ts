import { validateAdminAccess } from "@/lib/security";
import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    await validateAdminAccess(user.id);
    console.log("User is authenticated!");
    return NextResponse.json({ isAdmin: true });
  } catch (error: any) {
    console.error("Validation error:", error);
    return new NextResponse("Unauthorized", { status: 401 });
  }
}
