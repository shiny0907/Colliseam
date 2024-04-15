import { NextResponse } from "next/server";
import mail from '@sendgrid/mail';

const apiKey = process.env.SENDGRID_API_KEY || ''; // Set a default value if the environment variable is undefined
mail.setApiKey(apiKey);

export async function POST(req: Request){
    const { name, email, message } = await req.json();
    console.log("Name: ", name)
    console.log("Email: ", email)
    console.log("Message: ", message)

    const msg = `
    Name: ${name}\r\n
    Email: ${email}\r\n
    Message: ${message}
    `;

    const data = {
        to: 'abrabta123@gmail.com',
        from: 'contact@nexdev.org',
        subject: 'Contact Form Submission',
        text: msg,
        html: msg.replace(/\r\n/g, '<br>')
    };
    mail.send(data);

    return NextResponse.json({ status: 'Ok', name, email, message});
}