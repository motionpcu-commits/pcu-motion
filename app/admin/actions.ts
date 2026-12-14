"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/supabase/server";

// 관리자인지 한 번 더 확인 (데이터베이스 권한 설정으로도 막혀 있음)
async function requireAdmin() {
  const { supabase, user, profile } = await getCurrentUser();
  if (!user || profile?.status !== "approved" || profile.role !== "admin") redirect("/members");
  return { supabase, user };
}

function done(tab: string) {
  revalidatePath("/", "layout");
  redirect(`/admin?tab=${tab}&saved=1`);
}

const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const checked = (f: FormData, k: string) => f.get(k) === "on";

// ----- 공지 -----
export async function createNotice(form: FormData) {
  const { supabase, user } = await requireAdmin();
  const title = text(form, "title");
  if (!title) redirect("/admin?tab=notices");
  await supabase.from("notices").insert({
    title,
    body: text(form, "body"),
    is_public: checked(form, "is_public"),
    pinned: checked(form, "pinned"),
    author_id: user.id,
  });
  done("notices");
}

export async function deleteNotice(form: FormData) {
  const { supabase } = await requireAdmin();
  await supabase.from("notices").delete().eq("id", text(form, "id"));
  done("notices");
}

// ----- 일정 -----
export async function createEvent(form: FormData) {
  const { supabase } = await requireAdmin();
  const title = text(form, "title");
  const event_date = text(form, "event_date");
  if (!title || !event_date) redirect("/admin?tab=events");
  await supabase.from("events").insert({
    title,
    event_date,
    description: text(form, "description"),
    is_public: checked(form, "is_public"),
  });
  done("events");
}

export async function deleteEvent(form: FormData) {
  const { supabase } = await requireAdmin();
  await supabase.from("events").delete().eq("id", text(form, "id"));
  done("events");
}

// ----- 서류함 -----
export async function createDocument(form: FormData) {
  const { supabase } = await requireAdmin();
  const title = text(form, "title");
  const url = text(form, "url");
  if (!title || !/^https?:\/\//.test(url)) redirect("/admin?tab=docs");
  await supabase.from("documents").insert({
    title,
    url,
    description: text(form, "description"),
    sort_order: Number(text(form, "sort_order")) || 0,
  });
  done("docs");
}

export async function deleteDocument(form: FormData) {
  const { supabase } = await requireAdmin();
  await supabase.from("documents").delete().eq("id", text(form, "id"));
  done("docs");
}

// ----- 사이트 설정 -----
export async function saveSettings(form: FormData) {
  const { supabase } = await requireAdmin();
  const updates: Promise<unknown>[] = [];
  for (const [key, value] of form.entries()) {
    if (!key.startsWith("setting:")) continue;
    const k = key.slice("setting:".length);
    let v = String(value).trim();
    // 링크 칸에는 https:// 로 시작하는 주소만 저장
    if (k.endsWith("_url") && v && !/^https?:\/\//.test(v)) v = "";
    updates.push(Promise.resolve(supabase.from("settings").update({ value: v }).eq("key", k)));
  }
  await Promise.all(updates);
  done("settings");
}

// ----- 회원 -----
export async function updateMember(form: FormData) {
  const { supabase, user } = await requireAdmin();
  const id = text(form, "id");
  const status = text(form, "status");
  const role = text(form, "role");
  // 실수로 자기 자신의 관리자 권한을 없애지 않도록 막음
  if (id === user.id && (status !== "approved" || role !== "admin")) redirect("/admin?tab=members&self=1");
  if (!["pending", "approved", "rejected"].includes(status) || !["member", "admin"].includes(role)) {
    redirect("/admin?tab=members");
  }
  await supabase.from("profiles").update({ status, role }).eq("id", id);
  done("members");
}
