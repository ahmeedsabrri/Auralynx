import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import type { NextAuthOptions } from "next-auth";
import { authOptions } from "@/lib/auth/spotify";
import { UserTasteService } from "@/services/user/userTasteService";

export async function GET() {
  const session = await getServerSession(authOptions as NextAuthOptions);

  if (!session || !session.user) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const taste = await UserTasteService.getUserTasteSummary();

  return NextResponse.json(taste);
}
