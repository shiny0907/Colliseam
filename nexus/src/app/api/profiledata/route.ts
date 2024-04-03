import { sql, QueryResultRow  } from '@vercel/postgres';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const queryParams = new URLSearchParams(request.url.split('?')[1]); // Extract query parameters from URL
    const email = queryParams.get('email'); // Get the value of the 'email' parameter from the query string
    // const user = queryParams.get('username'); // Get the value of the 'username' parameter from the query string

    if (!email) {
      return NextResponse.json({ error: "Email parameter is missing" }, { status: 500 });
    }
    // if (!user) {
    //   return NextResponse.json({ error: "Username parameter is missing" }, { status: 500 });
    // }

    const result = await sql<QueryResultRow>
    `SELECT username, email, aboutme, interests, achievements, coursestaking, coursestaken FROM profiles WHERE email = ${email}`; // Select only necessary columns
    // const result = await sql`SELECT * FROM users WHERE email = ${email}`;

    return NextResponse.json({ result }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
}
