import { sql, QueryResultRow } from '@vercel/postgres';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const queryParams = new URLSearchParams(request.url.split('?')[1]); // Extract query parameters from URL
    const ident = queryParams.get('ident'); // Get the value of the 'email' parameter from the query string

    if (!ident) {
      return NextResponse.json({ error: "Search parameter username or email is missing" }, { status: 500 });
    }

    console.log("Profile Data API called.")
    const result = await sql<QueryResultRow>`
      SELECT username, email, aboutme, interests, achievements, coursestaking, coursestaken, profpic 
      FROM profiles 
      WHERE username = ${ident} OR email = ${ident}`;
      
    return NextResponse.json({ result }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
}
