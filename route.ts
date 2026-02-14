import { NextResponse } from 'next/server';

// Cache token in memory on the server
let cachedToken: { access_token: string; expires_at: number } | null = null;

export async function GET() {
  // If cached and not expired (with 60s buffer), return it
  if (cachedToken && cachedToken.expires_at > Date.now() + 60_000) {
    return NextResponse.json({ access_token: cachedToken.access_token });
  }

  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return NextResponse.json(
      { error: 'Spotify credentials not configured. Copy .env.example to .env.local and add your keys.' },
      { status: 500 }
    );
  }

  try {
    const res = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`,
      },
      body: 'grant_type=client_credentials',
    });

    if (!res.ok) {
      const text = await res.text();
      return NextResponse.json({ error: `Spotify auth failed: ${text}` }, { status: res.status });
    }

    const data = await res.json();
    cachedToken = {
      access_token: data.access_token,
      expires_at: Date.now() + data.expires_in * 1000,
    };

    return NextResponse.json({ access_token: cachedToken.access_token });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
