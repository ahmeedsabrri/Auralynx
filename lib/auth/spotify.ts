import type { NextAuthOptions } from "next-auth";
import SpotifyProvider from "next-auth/providers/spotify";
import { getEnv } from "@/config/env";

const SPOTIFY_AUTH_SCOPES = [
  "user-read-email",
  "user-read-private",
  "user-top-read",
  "user-read-recently-played",
  "user-library-read",
  "playlist-modify-public",
  "playlist-modify-private"
].join(" ");

export const authOptions: NextAuthOptions = {
  providers: [
    SpotifyProvider({
      clientId: getEnv("SPOTIFY_CLIENT_ID"),
      clientSecret: getEnv("SPOTIFY_CLIENT_SECRET"),
      authorization: `https://accounts.spotify.com/authorize?scope=${encodeURIComponent(
        SPOTIFY_AUTH_SCOPES
      )}`
    })
  ],
  secret: getEnv("NEXTAUTH_SECRET"),
  callbacks: {
    async jwt({ token, account, user }: { token: any; account?: any; user?: any }) {
      if (account && user) {
        return {
          ...token,
          accessToken: account.access_token,
          accessTokenExpires: account.expires_at
            ? account.expires_at * 1000
            : Date.now() + 3600 * 1000,
          refreshToken: account.refresh_token,
          spotifyUserId: account.providerAccountId
        };
      }

      if (token.accessTokenExpires && Date.now() < token.accessTokenExpires) {
        return token;
      }

      return token;
    },
    async session({ session, token }: { session: any; token: any }) {
      if (token && session.user) {
        (session as any).accessToken = token.accessToken;
        (session as any).spotifyUserId = token.spotifyUserId;
      }
      return session;
    }
  }
};
