import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import type { NextAuthOptions } from "next-auth";
import { authOptions } from "@/lib/auth/spotify";
import { SpotifyClient } from "@/lib/spotify/client";

export async function GET() {
  const session = await getServerSession(authOptions as NextAuthOptions);

  if (!session || !session.user) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    const spotify = await SpotifyClient.fromServerSession();
    const me = await spotify.me();

    return NextResponse.json({
      displayName: me.display_name ?? session.user.name ?? "Spotify User",
      imageUrl: me.images?.[0]?.url ?? (session.user as any).image ?? null,
      country: me.country ?? null
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error("/api/user/profile error", error);
    return NextResponse.json(
      {
        displayName: session.user.name ?? "Spotify User",
        imageUrl: (session.user as any).image ?? null,
        country: null
      },
      { status: 200 }
    );
  }
}
