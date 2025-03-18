import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const user_id = searchParams.get("user_id");

  if (!user_id) {
    return NextResponse.json({ error: "Missing user ID" }, { status: 400 });
  }

  try {
    const SECRET = process.env.JWT_SECRET;
    const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/github/repos?user_id=${user_id}`, {
      method: "GET",
      headers: {
        "X-Custom-Authorization": `Bearer ${SECRET}`,
      },
    });

    const data = await response.json();
    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.error("Error fetching repositories:", error);
    return NextResponse.json({ error: `Failed to get repositories (middleman): ${error}` }, { status: 500 });
  }
}
