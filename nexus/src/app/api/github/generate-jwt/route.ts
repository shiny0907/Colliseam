import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";

export async function GET() {
    
  try {
    console.log("Generating JWT Token");
    // Load private key from environment variable
    const privateKey = process.env.GITHUB_APP_PRIVATE_KEY;

    if (!privateKey) {
      return NextResponse.json({ error: "GITHUB_APP_PRIVATE_KEY is missing" }, { status: 500 });
    }

    // Load GitHub App ID from environment variable
    const appId = process.env.GITHUB_APP_ID;
    if (!appId) {
      return NextResponse.json({ error: "GITHUB_APP_ID is missing" }, { status: 500 });
    }

    // Generate JWT payload
    const payload = {
      iat: Math.floor(Date.now() / 1000), // Issued at time
      exp: Math.floor(Date.now() / 1000) + 600, // Expires in 10 minutes
      iss: appId, // GitHub App ID
    };

    // Sign JWT
    const token = jwt.sign(payload, privateKey, { algorithm: "RS256" });

    return NextResponse.json({ token: token });
  } catch (error) {
    return NextResponse.json({ error: `Error retrieving the JWT Token: ${error}` }, { status: 500 });
  }
}
