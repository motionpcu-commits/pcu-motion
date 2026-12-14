import Link from "next/link";
import { redirect } from "next/navigation";
import SiteHeader from "../site-header";
import { getCurrentUser, getSettings } from "@/lib/supabase/server";

export default async function MembersPage() {
  const { supabase, user, profile } = await getCurrentUser();
  if (!user) redirect("/login");

  // 아직 승인되지 않은 사람
  if (!profile || profile.status !== "approved") {
    return (
      <>
        <SiteHeader variant="members" />
        <main className="container narrow" style={{ paddingTop: 96, paddingBottom: 120 }}>
          <h1 className="display" style={{ fontSize: 44 }}>
            {profile?.status === "rejected" ? "가입이 승인되지 않았어요" : "승인을 기다리고 있어요"}
          </h1>
          <p className="muted" style={{ marginTop: 16 }}>
            {profile?.nickname ?? "부원"}님, 로그인은 완료됐어요.{" "}
            {profile?.status === "rejected"
              ? "착오라고 생각되면 임원진에게 SNS DM으로 문의해 주세요."
              : "임원진이 부원 명단을 확인하고 승인하면 부원 공간이 열려요."}
          </p>
        </main>
      </>
    );
  }

  const today = new Date().toISOString().slice(0, 10);
  const [settings, notices, events, docs] = await Promise.all([
    getSettings(),
    supabase
      .from("notices")
      .select("id, title, pinned, is_public, created_at")
      .order("pinned", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(10),
    supabase
      .from("events")
      .select("id, title, event_date, description")
      .gte("event_date", today)
      .order("event_date")
      .limit(8),
    supabase.from("documents").select("*").order("sort_order").order("created_at"),
  ]);

  return (
    <>
      <SiteHeader variant="members" />
      <main className="container" style={{ paddingTop: 56, paddingBottom: 88, display: "grid", gap: 56 }}>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "end", gap: 16 }}>
          <div>
            <h1 className="display" style={{ fontSize: 48 }}>부원 공간</h1>
            <p className="muted" style={{ marginTop: 12 }}>
              {profile.nickname}님, 반가워요. 부원 전용 공지, 일정, 동아리 서류를 한곳에 모았어요.
            </p>
          </div>
          {profile.role === "admin" && (
            <Link href="/admin" className="btn btn-primary btn-small">관리자 화면</Link>
          )}
        </div>

        <section id="notice">
          <h2 style={{ fontSize: 24, marginBottom: 20 }}>공지사항</h2>
          <div style={{ display: "grid", gap: 12 }}>
            {(notices.data ?? []).length === 0 && <p className="faint">아직 공지가 없어요.</p>}
            {(notices.data ?? []).map((n) => (
              <Link key={n.id} href={`/members/notices/${n.id}`} className="card" style={{ padding: "20px 24px" }}>
                <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "8px 24px" }}>
                  <span style={{ fontWeight: 700 }}>
                    {n.pinned && <span className="tag">중요</span>}
                    {n.title}
                  </span>
                  <span className="faint">{new Date(n.created_at).toLocaleDateString("ko-KR")}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <div className="grid" style={{ gap: 24 }}>
          <section id="schedule" className="card-outline" style={{ padding: 28 }}>
            <h2 style={{ fontSize: 24, marginBottom: 16 }}>다가오는 일정</h2>
            {(events.data ?? []).length === 0 ? (
              <p className="faint">등록된 일정이 없어요.</p>
            ) : (
              <div className="rows">
                {(events.data ?? []).map((e) => (
                  <div key={e.id}>
                    <span className="when" style={{ width: 96 }}>
                      {new Date(e.event_date + "T00:00:00").toLocaleDateString("ko-KR", { month: "long", day: "numeric" })}
                    </span>
                    <span className="what">
                      {e.title}
                      {e.description && <span className="faint" style={{ display: "block" }}>{e.description}</span>}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section id="server" className="card-outline" style={{ padding: 28 }}>
            <h2 style={{ fontSize: 24, marginBottom: 16 }}>마인크래프트 서버</h2>
            <p className="faint">서버 주소</p>
            <p style={{ margin: "4px 0 16px", fontSize: 20, fontWeight: 700 }}>{settings.server_address || "-"}</p>
            <p className="faint">버전 · 운영 기간</p>
            <p style={{ margin: "4px 0 16px", fontSize: 18 }}>
              {settings.server_version || "-"} · {settings.server_period || "-"}
            </p>
            <p className="muted">접속 전 디스코드 연동과 서버 규칙을 꼭 확인해 주세요.</p>
            <div className="btn-row" style={{ marginTop: 20 }}>
              {settings.server_rules_url && (
                <a href={settings.server_rules_url} className="btn btn-primary btn-small">서버 규칙 보기</a>
              )}
              {settings.discord_url && (
                <a href={settings.discord_url} className="btn btn-ghost btn-small">동아리 디스코드</a>
              )}
            </div>
          </section>
        </div>

        <section id="docs">
          <h2 style={{ fontSize: 24, marginBottom: 20 }}>서류함</h2>
          {(docs.data ?? []).length === 0 ? (
            <p className="faint">등록된 서류가 없어요.</p>
          ) : (
            <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16 }}>
              {(docs.data ?? []).map((d) => (
                <a key={d.id} href={d.url} className="card" style={{ padding: 22 }} target="_blank" rel="noreferrer">
                  <p style={{ fontWeight: 700, fontSize: 18 }}>{d.title}</p>
                  {d.description && <p className="faint" style={{ marginTop: 4 }}>{d.description}</p>}
                </a>
              ))}
            </div>
          )}
          <p className="faint" style={{ marginTop: 16 }}>
            회원명부처럼 개인정보가 담긴 서류는 이곳에 올리지 말고 임원진만 따로 관리해 주세요.
          </p>
        </section>
      </main>
    </>
  );
}
