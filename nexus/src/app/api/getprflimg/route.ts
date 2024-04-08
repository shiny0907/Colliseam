import { NextResponse } from 'next/server';
import { NextApiRequest, NextApiResponse } from 'next';

import { sql } from '@vercel/postgres';


export async function GET(req: NextApiRequest, res: NextApiResponse) {
    const { username } =  req.query;

    const query = 'SELETE profpic FROM profiles WHERE username = $1';

    try{
        const result = await sql.query(query, [username]);
        if (result.rows.length > 0) {
          const imageData = result.rows[0].profpic;
          res.writeHead(200, { 'Content-Type': 'image/jpeg' });
          res.end(imageData, 'binary');
        } else {
          res.status(404).json({ message: 'Image not found' });
        }
      } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error fetching image' });
      }
    
    
    
  return NextResponse.json({ status: true });

}