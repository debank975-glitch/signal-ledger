import { NextResponse } from "next/server";
import { refreshEditorSessionFromCookie } from "@/lib/editorial/auth";

export async function GET(request: Request) {
  const refreshed = await refreshEditorSessionFromCookie();
  const destination = new URL(
    refreshed ? "/editor" : "/editor/login",
    request.url,
  );
  return NextResponse.redirect(destination, 303);
}
