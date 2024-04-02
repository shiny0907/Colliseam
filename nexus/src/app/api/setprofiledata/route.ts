import { sql } from '@vercel/postgres';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const {
      email,
      profpic,
      aboutme,
      interests,
      socials,
      achievements,
      coursestaking,
      coursestaken,
      g_created,
      g_in,
    } = await request.json();

    if (!email) {
      return NextResponse.json({ error: "Email parameter is required" }, { status: 400 });
    }

    // Check if the email exists in the users table
    const existingUser = await sql`
      SELECT * FROM users WHERE email = ${email};
    `;

    if (existingUser.rows.length === 0) {
      return NextResponse.json({ error: "User with the provided email does not exist" }, { status: 404 });
    }

    // Insert data into the profile table
    const result = await sql`
      INSERT INTO profile (user_id, profpic, aboutme, interests, socials, achievements, coursestaking, coursestaken, g_created, g_in)
      VALUES (${existingUser.rows[0].id}, ${profpic}, ${aboutme}, ${interests}, ${socials}, ${achievements}, ${coursestaking}, ${coursestaken}, ${g_created}, ${g_in})
      RETURNING *;
    `;

    return NextResponse.json({ result }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
}
