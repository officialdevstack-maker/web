import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  if (process.env.NODE_ENV === "production") {
    return new NextResponse("Not found", { status: 404 });
  }

  const role = request.nextUrl.searchParams.get("role");
  const jar = await cookies();

  if (role === "admin" || role === "listener") {
    jar.set("spur_dev_role", role, { httpOnly: true, sameSite: "lax", path: "/" });
  } else {
    jar.delete("spur_dev_role");
  }

  return NextResponse.redirect(new URL(role === "admin" ? "/admin" : "/", request.url));
}
