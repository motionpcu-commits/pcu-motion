import Link from "next/link";
import { redirect } from "next/navigation";
import SiteHeader from "../site-header";
import { getCurrentUser, type Profile } from "@/lib/supabase/server";
import {
  createDocument, createEvent, createNotice, deleteDocument, deleteEvent,
  deleteNotice, saveSettings, updateMember,
} from "./actions";

const TABS = [
  { id: "notices", label: "공지" },
  { id: "events", label: "일정" },
  { id: "docs", label: "서류함" },
  { id: "settings", label: "사이트 설정" },
  { id: "members", label: "회원 승인" },
];

const STATUS_LABEL = { pending: "승인 대기", approved: "승인됨", rejected: "거절됨" } as const;

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; saved?: string; self?: string }>;
}) {
  const { tab = "notices", saved, self } = await searchParams;
  const { supabase, user, profile } = await getCurrentUser();
  if (!user) redirect("/login");
  if (profile?.status !== "approved" || profile.role !== "admin") redirect("/members");

  return (
    <>
      <SiteHeader variant="members" />
      <main className="container" style={{ paddingTop: 56, paddingBottom: 88, maxWidth: 880 }}>
        <Link href="/members" className="faint">← 부원 공간</Link>
        <h1 className="display" style={{ fontSize: 44, marginTop: 16 }}>관리자 화면</h1>

        <nav className="admin-nav" aria-label="관리 메뉴">
          {TABS.map((t) => (
            <Link key={t.id} href={`/admin?tab=${t.id}`} className={`btn btn-small ${t.id === tab ? "btn-primary" : "btn-ghost"}`}>
              {t.label}
            </Link>
          ))}
        </nav>

        {saved && <p className="alert" role="status" style={{ marginTop: 0, marginBottom: 24 }}>저장했어요.</p>}
        {self && (
          <p className="alert" role="alert" style={{ marginTop: 0, marginBottom: 24 }}>
            본인의 관리자 권한은 여기서 바꿀 수 없어요. 다른 임원이 바꿔 주세요.
          </p>
        )}

        {tab === "notices" && <NoticesTab supabase={supabase} />}
        {tab === "events" && <EventsTab supabase={supabase} />}
        {tab === "docs" && <DocsTab supabase={supabase} />}
        {tab === "settings" && <SettingsTab supabase={supabase} />}
        {tab === "members" && <MembersTab supabase={supabase} />}
      </main>
    </>
  );
}

type SB = Awaited<ReturnType<typeof getCurrentUser>>["supabase"];

async function NoticesTab({ supabase }: { supabase: SB }) {
  const { data } = await supabase.from("notices").select("id, title, is_public, pinned, created_at").order("created_at", { ascending: false });
  return (
    <>
      <form action={createNotice} className="form card">
        <h2 style={{ fontSize: 20 }}>새 공지 쓰기</h2>
        <label>제목<input type="text" name="title" required /></label>
        <label>내용<textarea name="body" /></label>
        <label className="check"><input type="checkbox" name="pinned" /> 중요 공지 (맨 위에 고정)</label>
        <label className="check"><input type="checkbox" name="is_public" /> 공개 페이지 &apos;최근 소식&apos;에도 보이기</label>
        <div><button type="submit" className="btn btn-primary">올리기</button></div>
      </form>
      <h2 style={{ fontSize: 20, margin: "40px 0 8px" }}>올린 공지</h2>
      {(data ?? []).map((n) => (
        <div className="admin-item" key={n.id}>
          <span>
            {n.pinned && <span className="tag">중요</span>}
            {n.is_public && <span className="tag tag-quiet">공개</span>}
            {n.title} <span className="faint">· {new Date(n.created_at).toLocaleDateString("ko-KR")}</span>
          </span>
          <form action={deleteNotice}>
            <input type="hidden" name="id" value={n.id} />
            <button type="submit" className="btn btn-danger btn-small">삭제</button>
          </form>
        </div>
      ))}
    </>
  );
}

async function EventsTab({ supabase }: { supabase: SB }) {
  const { data } = await supabase.from("events").select("*").order("event_date", { ascending: false });
  return (
    <>
      <form action={createEvent} className="form card">
        <h2 style={{ fontSize: 20 }}>일정 추가</h2>
        <label>날짜<input type="date" name="event_date" required /></label>
        <label>일정 이름<input type="text" name="title" required placeholder="예: 12월 게임대회" /></label>
        <label>메모 (선택)<input type="text" name="description" placeholder="예: 동아리방, 저녁 7시" /></label>
        <label className="check"><input type="checkbox" name="is_public" /> 외부에 공개해도 되는 일정</label>
        <div><button type="submit" className="btn btn-primary">추가</button></div>
      </form>
      <h2 style={{ fontSize: 20, margin: "40px 0 8px" }}>등록된 일정</h2>
      {(data ?? []).map((e) => (
        <div className="admin-item" key={e.id}>
          <span><b style={{ color: "var(--accent-soft)" }}>{e.event_date}</b> {e.title}</span>
          <form action={deleteEvent}>
            <input type="hidden" name="id" value={e.id} />
            <button type="submit" className="btn btn-danger btn-small">삭제</button>
          </form>
        </div>
      ))}
    </>
  );
}

async function DocsTab({ supabase }: { supabase: SB }) {
  const { data } = await supabase.from("documents").select("*").order("sort_order").order("created_at");
  return (
    <>
      <form action={createDocument} className="form card">
        <h2 style={{ fontSize: 20 }}>서류 링크 추가</h2>
        <p className="faint">파일은 동아리 구글 드라이브에 올리고, &apos;링크가 있는 모든 사용자&apos;가 아니라 부원에게만 공유한 뒤 링크를 붙여 넣으세요.</p>
        <label>서류 이름<input type="text" name="title" required placeholder="예: 회칙" /></label>
        <label>설명 (선택)<input type="text" name="description" placeholder="예: 2027년 전부개정본" /></label>
        <label>링크<input type="url" name="url" required placeholder="https://drive.google.com/..." /></label>
        <label>순서 (작은 숫자가 앞)<input type="text" name="sort_order" inputMode="numeric" defaultValue="0" /></label>
        <div><button type="submit" className="btn btn-primary">추가</button></div>
      </form>
      <h2 style={{ fontSize: 20, margin: "40px 0 8px" }}>등록된 서류</h2>
      {(data ?? []).map((d) => (
        <div className="admin-item" key={d.id}>
          <span>{d.title} <span className="faint">{d.description}</span></span>
          <form action={deleteDocument}>
            <input type="hidden" name="id" value={d.id} />
            <button type="submit" className="btn btn-danger btn-small">삭제</button>
          </form>
        </div>
      ))}
    </>
  );
}

async function SettingsTab({ supabase }: { supabase: SB }) {
  const { data } = await supabase.from("settings").select("*").order("sort_order");
  return (
    <form action={saveSettings} className="form card">
      <h2 style={{ fontSize: 20 }}>사이트 설정</h2>
      <p className="faint">&apos;공개&apos; 항목은 누구나, &apos;부원 전용&apos; 항목은 승인된 부원만 볼 수 있어요.</p>
      {(data ?? []).map((s) => (
        <label key={s.key}>
          {s.label} <span className="faint" style={{ fontWeight: 400 }}>({s.is_public ? "공개" : "부원 전용"})</span>
          <input type="text" name={`setting:${s.key}`} defaultValue={s.value} />
        </label>
      ))}
      <div><button type="submit" className="btn btn-primary">저장</button></div>
    </form>
  );
}

async function MembersTab({ supabase }: { supabase: SB }) {
  const { data } = await supabase.from("profiles").select("*").order("status").order("created_at", { ascending: false });
  const members = (data ?? []) as Profile[];
  return (
    <>
      <p className="muted">디스코드로 로그인한 사람이 여기에 나타나요. 부원 명단과 대조해서 승인해 주세요.</p>
      <div style={{ marginTop: 16 }}>
        {members.map((m) => (
          <form action={updateMember} className="admin-item" key={m.id}>
            <input type="hidden" name="id" value={m.id} />
            <span>
              <b>{m.nickname}</b>{" "}
              <span className="faint">· {STATUS_LABEL[m.status]} · {new Date(m.created_at).toLocaleDateString("ko-KR")} 가입</span>
            </span>
            <span className="form" style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <select name="status" defaultValue={m.status} aria-label={`${m.nickname} 상태`} style={{ width: "auto" }}>
                <option value="pending">승인 대기</option>
                <option value="approved">승인</option>
                <option value="rejected">거절</option>
              </select>
              <select name="role" defaultValue={m.role} aria-label={`${m.nickname} 역할`} style={{ width: "auto" }}>
                <option value="member">부원</option>
                <option value="admin">임원(관리자)</option>
              </select>
              <button type="submit" className="btn btn-primary btn-small">저장</button>
            </span>
          </form>
        ))}
      </div>
    </>
  );
}
