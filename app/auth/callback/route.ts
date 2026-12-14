import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// 디스코드 로그인이 끝나면 이 주소로 돌아옵니다.
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}/members`);
  }
  return NextResponse.redirect(`${origin}/login?error=1`);
}
