import { NextResponse } from 'next/server';
import { Resend } from 'resend'
import Email from '@/emails/welcome'

const resend = new Resend(process.env.RESEND_API_KEY)

export async function POST(request: Request) {
  const { username } = await request.json();
  const { email } = await request.json();
    await resend.emails.send({
        from: 'abrabta123@gmail.com',
        to: 'xtremeyolotube10@gmail.com',
        subject: 'Welcome to Nexus',
        react: Email({
          username: username,
          email: email
        }),
      });
    
    return NextResponse.json({ status: true });
}