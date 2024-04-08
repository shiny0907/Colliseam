import { sql } from '@vercel/postgres';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const {
      email,
      profpic,
      aboutme,
      interests,
      achievements,
      coursestaking,
      coursestaken,
      g_created,
      g_in,
      username
    } = await request.json();

    console.log(email, profpic, aboutme, interests, achievements, coursestaking, coursestaken, g_created, g_in, username);

    // Ensure profpic is not null, provide default value if it is
    const profpicUrl = profpic || "https://daisyui.com/images/stock/photo-1534528741775-53994a69daeb.jpg";

    if (!email) {
      console.log("Email parameter is required");
      return NextResponse.json({ error: "Email parameter is required" }, { status: 400 });
    }

    // Check if the email exists in the users table
    const existingUser = await sql`
      SELECT * FROM users WHERE email = ${email};
    `;

    if (existingUser.rows.length === 0) {
      console.log("User with the provided email does not exist");
      return NextResponse.json({ error: "User with the provided email does not exist" }, { status: 404 });
    }

    console.log("User exists");

    // Update data in the profile table
    const result = await sql`
      UPDATE profiles 
      SET profpic = ${profpicUrl}, 
          aboutme = ${aboutme}, 
          interests = ${interests}, 
          achievements = ${achievements}, 
          coursestaking = ${coursestaking}, 
          coursestaken = ${coursestaken}, 
          g_created = ${g_created}, 
          g_in = ${g_in}, 
          username = ${username}
      WHERE email = ${email}
      RETURNING *;
    `;

    console.log("Success :", result);
    return NextResponse.json({ result }, { status: 200 });
  } catch (error) {
    console.log("Error:", error);
    return NextResponse.json({ error }, { status: 500 });
  }
}
