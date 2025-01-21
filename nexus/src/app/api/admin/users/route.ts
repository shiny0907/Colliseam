import { validateAdminAccess } from "@/lib/security";
import { createClient } from "@/utils/supabase/server";
import { supabase } from "@/utils/supabase/superclient";
import Error from "next/error";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const rowsPerPage = parseInt(searchParams.get("rowsPerPage") || "10");
    const searchQuery = searchParams.get("search") || "";
    const searchCriteria = searchParams.get("searchCriteria") || "";
    const start = (page - 1) * rowsPerPage;
    const end = start + rowsPerPage - 1;

    const serverSupabase = createClient();

    // Validate admin access
    const {
      data: { user },
    } = await serverSupabase.auth.getUser();

    if (!user) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    // Validate admin access
    await validateAdminAccess(user.id);

    // Get all auth users for email data
    const { data: allUsers, error: allUsersError } = await supabase.auth.admin.listUsers();
    if (allUsersError) throw allUsersError;

    // Create a map of all users with their emails
    const userMap = new Map(allUsers?.users?.map(u => [u.id, { email: u.email }]));

    let query = supabase
      .from("users")
      .select(`
        *,
        roles (
          name
        )
      `, { count: "exact" });

    // Apply search filter if needed
    if (searchQuery) {
      switch (searchCriteria) {
        case 'email':
          query = query.ilike('email', `%${searchQuery}%`);
          break;
        case 'id':
          query = query.ilike('id', `%${searchQuery}%`);
          break;
        case 'roleName':
          query = query.ilike('roles.name', `%${searchQuery}%`);
          break;
        default:
          break;
      }
    }

    // Apply pagination
    const { data: users, error: usersError, count } = await query.range(start, end);

    if (usersError) throw usersError;

    // Combine user data with emails and flatten the structure
    const combinedData = users?.map(user => ({
      ...user,
      email: userMap.get(user.id)?.email || "",
      roleName: user.roles?.name || ""
    }));

    return NextResponse.json({
      users: combinedData,
      count: count || 0,
    });
  } catch (error: any) {
    console.error("Error in users API:", error);
    if (error.message === "Unauthorized access") {
      return new NextResponse("Unauthorized", { status: 401 });
    }
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
