import { NextResponse } from 'next/server';

export async function GET() {
  console.log("Client ID:", process.env.GOOGLE_CLIENT_ID);
  try {
    // Fetch the Google auth URL from your FastAPI backend
    const backendUrl = process.env.NEXT_PUBLIC_API_BASE_URL + '/api/v1/auth/login/google';
    const response = await fetch(backendUrl);

    if (!response.ok) {
      const errorBody = await response.text();
      console.error("Error fetching auth URL from backend:", errorBody);
      throw new Error('Failed to fetch authentication URL from the backend.');
    }

    const data = await response.json();
    const googleAuthUrl = data.url;

    if (!googleAuthUrl) {
        throw new Error('Backend did not return an auth URL.');
    }

    // Redirect the user to the Google authentication page
    return NextResponse.redirect(googleAuthUrl);
  } catch (error) {
    console.error('Login route error:', error);
    // Redirect to a local error page or show a generic error
    return NextResponse.json({ error: 'Authentication failed.' }, { status: 500 });
  }
}