import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import SiteHeader from "../site-header";

async function signInWithDiscord() {
  "use server";
  const supabase = await createClient();
  const h = await headers();
  const origin = process.env.NEXT_PUBLIC_SITE_URL || `https://${h.get("host")}`;
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "discord",
    options: { redirectTo: `${origin}/auth/callback` },
  });
  if (error || !data.url) redirect("/login?error=1");
  redirect(data.url);
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  return (
    <>
      <SiteHeader />
      <main className="container narrow" style={{ paddingTop: 96, paddingBottom: 120 }}>
        <h1 className="display" style={{ fontSize: 48 }}>부원 로그인</h1>
        <p className="muted" style={{ marginTop: 12 }}>
          동아리 디스코드에서 쓰는 계정으로 로그인해 주세요. 처음 로그인하면 임원진이 승인한 뒤부터
          부원 공간을 볼 수 있어요.
        </p>
        {error && (
          <p className="alert" role="alert">
            로그인에 실패했어요. 잠시 후 다시 시도해 주세요.
          </p>
        )}
        <form action={signInWithDiscord} style={{ marginTop: 32 }}>
          <button type="submit" className="btn btn-discord">
            디스코드로 로그인
          </button>
        </form>
      </main>
    </>
  );
}
