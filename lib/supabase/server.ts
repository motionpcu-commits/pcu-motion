import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// 서버(페이지, 서버 액션)에서 쓰는 Supabase 연결
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // 페이지 렌더링 중에는 쿠키를 쓸 수 없음 — proxy.ts 가 대신 갱신합니다.
          }
        },
      },
    }
  );
}

export type Profile = {
  id: string;
  nickname: string | null;
  avatar_url: string | null;
  status: "pending" | "approved" | "rejected";
  role: "member" | "admin";
  created_at: string;
};

// 로그인한 사람과 그 사람의 회원 정보를 함께 가져옵니다.
export async function getCurrentUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { supabase, user: null, profile: null };

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single<Profile>();

  return { supabase, user, profile };
}

// 설정 값들을 { key: value } 형태로 가져옵니다.
export async function getSettings() {
  const supabase = await createClient();
  const { data } = await supabase.from("settings").select("key, value");
  const map: Record<string, string> = {};
  (data ?? []).forEach((row) => (map[row.key] = row.value));
  return map;
}
