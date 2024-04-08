import { NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';


export async function POST(request: Request) {
    const { imageData, username } = await request.json();

    const query = 'UPDATE profiles SET profpic = $1 WHERE username = $2';

    try{
      await sql.query(query, [imageData, username]);
    } catch (error) {
        console.log("Error: ", error)
        NextResponse.json({ message: 'Error saving image' });
        return NextResponse.json({ error }, { status: 500 });
    }
    
    
    
  return NextResponse.json({ status: true });
}