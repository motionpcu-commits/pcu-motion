import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import SiteHeader from "../../../site-header";
import { getCurrentUser } from "@/lib/supabase/server";

export default async function NoticePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, user, profile } = await getCurrentUser();
  if (!user) redirect("/login");
  if (profile?.status !== "approved") redirect("/members");

  const { data: notice } = await supabase.from("notices").select("*").eq("id", id).single();
  if (!notice) notFound();

  return (
    <>
      <SiteHeader variant="members" />
      <main className="container narrow" style={{ paddingTop: 56, paddingBottom: 88 }}>
        <Link href="/members#notice" className="faint">← 공지 목록</Link>
        <h1 style={{ fontSize: 32, marginTop: 20 }}>
          {notice.pinned && <span className="tag">중요</span>}
          {notice.title}
        </h1>
        <p className="faint" style={{ marginTop: 8 }}>
          {new Date(notice.created_at).toLocaleDateString("ko-KR")}
          {notice.is_public && " · 공개 페이지에도 게시됨"}
        </p>
        <div className="body-text" style={{ marginTop: 32 }}>{notice.body}</div>
      </main>
    </>
  );
}
