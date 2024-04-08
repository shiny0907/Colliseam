import { NextResponse } from 'next/server';
import next, { NextApiRequest, NextApiResponse } from 'next';

import { sql } from '@vercel/postgres';


export async function GET(req: Request, res: NextApiResponse) {
    
    const queryParams = new URLSearchParams(req.url.split('?')[1]);
    const username = queryParams.get('username');

    const query = 'SELECT profpic FROM profiles WHERE username = $1';

    try{
        const result = await sql.query(query, [username]);
        if (result.rows.length > 0) {
          const imageData = result.rows[0].profpic;

          return new NextResponse(imageData, {
            status: 200,
            headers: { 'Content-Type': 'image/jpeg' },
          },  );
        } else {
          NextResponse.json({ message: 'Image not found' }, {status: 404});
        }
      } catch (error) {
        console.error(error);
        return NextResponse.json({ error }, { status: 500 });
      }        
  return NextResponse.json({ status: true });

}