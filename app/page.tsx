import Link from "next/link";
import SiteHeader from "./site-header";
import { createClient, getSettings } from "@/lib/supabase/server";

// ===== 해마다 바뀌는 글은 여기서 고치면 됩니다 =====
const INTRO = [
  { name: "게임", text: "혼자 하던 게임을 같이. 매달 게임대회를 열어요." },
  { name: "애니메이션", text: "좋아하는 작품을 같이 보고 이야기해요." },
  { name: "버튜버", text: "버츄얼유튜버 이야기도 마음껏 할 수 있어요." },
  { name: "일본문화", text: "2027년부터 하나미, 칠석 같은 행사를 함께해요." },
];

const ACTIVITIES = [
  { when: "매월", title: "게임대회", text: "달마다 종목을 바꿔 가며 부원끼리 겨뤄요." },
  { when: "약 2개월마다", title: "노래방 대회", text: "애니송, 게임 OST, 버튜버 노래까지 뭐든 환영." },
  { when: "방학", title: "마인크래프트 서버", text: "방학 동안 동아리 전용 서버에서 마을을 짓고 미니게임을 해요." },
  { when: "1·2학기", title: "동아리박람회 부스", text: "일본 축제 게임(엔니치) 부스와 오미쿠지 뽑기를 운영해요." },
  { when: "계절 행사", title: "하나미 · 칠석 · 크리스마스", text: "벚꽃놀이, 칠석축제, 크리스마스 이벤트로 한 해를 채워요." },
  { when: "학기마다", title: "개강 · 종강파티", text: "학기 시작과 끝은 학교 밖에서 다 같이." },
];

const YEAR = "2027";
const CALENDAR = [
  { when: "1학기 개강", what: "개강파티 · 1학기 동아리박람회" },
  { when: "4월", what: "하나미 (벚꽃놀이)" },
  { when: "1학기 종강", what: "종강파티" },
  { when: "7월", what: "칠석축제 · 여름방학 마인크래프트 서버" },
  { when: "2학기 개강", what: "개강파티 · 2학기 동아리박람회" },
  { when: "12월", what: "크리스마스 이벤트 · 외부 행사 참여 · 종강파티 · 겨울방학 서버" },
];
// ================================================

export default async function HomePage() {
  const supabase = await createClient();
  const [settings, { data: notices }] = await Promise.all([
    getSettings(),
    supabase
      .from("notices")
      .select("id, title, created_at")
      .eq("is_public", true)
      .order("created_at", { ascending: false })
      .limit(3),
  ]);

  const joinInfo = [
    { label: "누가", value: settings.join_target },
    { label: "회비", value: settings.fee },
    { label: "동아리방", value: settings.room },
    { label: "문의", value: settings.contact },
  ];

  return (
    <>
      <SiteHeader />

      <section id="top" className="container" style={{ paddingTop: 96, paddingBottom: 80 }}>
        <p className="eyebrow" style={{ fontSize: 15, marginBottom: 16 }}>배재대학교 중앙동아리</p>
        <h1 className="display" style={{ fontSize: "clamp(44px, 7vw, 88px)", lineHeight: 1.1 }}>
          게임하고, 애니 보고,
          <br />
          같이 노는 곳.
        </h1>
        <p className="muted" style={{ marginTop: 28, maxWidth: 620, fontSize: 18 }}>
          모션은 게임·애니메이션·버츄얼유튜버를 좋아하는 사람들이 모여 함께 플레이하고 감상하는
          동아리예요. 2027년부터는 일본문화까지 함께 즐깁니다. 전공은 상관없어요.
        </p>
        <div className="btn-row" style={{ marginTop: 36 }}>
          <Link href="#join" className="btn btn-primary">가입 안내 보기</Link>
          <a href="https://www.instagram.com/pcu_motion" className="btn btn-ghost">인스타그램 @pcu_motion</a>
        </div>
      </section>

      <section id="about" className="band">
        <div className="container grid-4" style={{ paddingTop: 72, paddingBottom: 72 }}>
          {INTRO.map((item) => (
            <div key={item.name}>
              <p className="display" style={{ fontSize: 36, color: "var(--accent-soft)" }}>{item.name}</p>
              <p className="muted" style={{ marginTop: 8 }}>{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      {notices && notices.length > 0 && (
        <section className="container" style={{ paddingTop: 72 }}>
          <h2 className="h2">최근 소식</h2>
          <div className="rows">
            {notices.map((n) => (
              <div key={n.id}>
                <span className="when">{new Date(n.created_at).toLocaleDateString("ko-KR")}</span>
                <span className="what">{n.title}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      <section id="activities" className="container section">
        <h2 className="h2">이런 걸 해요</h2>
        <div className="grid">
          {ACTIVITIES.map((a) => (
            <div className="card" key={a.title}>
              <p className="eyebrow">{a.when}</p>
              <h3>{a.title}</h3>
              <p className="muted">{a.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="calendar" className="band">
        <div className="container section">
          <h2 className="h2">{YEAR} 연간 일정</h2>
          <div className="rows">
            {CALENDAR.map((c) => (
              <div key={c.when}>
                <span className="when">{c.when}</span>
                <span className="what">{c.what}</span>
              </div>
            ))}
          </div>
          <p className="faint" style={{ marginTop: 20 }}>
            게임대회는 매월, 노래방 대회는 약 2개월마다 열려요. 정확한 날짜는 인스타그램과
            X(@pcu_motion)에 공지합니다.
          </p>
        </div>
      </section>

      <section id="join" className="container section">
        <h2 className="h2">가입 안내</h2>
        <div className="grid">
          {joinInfo.map((j) => (
            <div className="card-outline" key={j.label}>
              <p className="eyebrow">{j.label}</p>
              <p style={{ marginTop: 6, fontSize: 18 }}>{j.value || "-"}</p>
            </div>
          ))}
        </div>
        {settings.apply_url ? (
          <a href={settings.apply_url} className="btn btn-primary" style={{ marginTop: 32, fontSize: 17 }}>
            가입 신청하기
          </a>
        ) : (
          <p className="faint" style={{ marginTop: 32 }}>가입 신청 기간이 아니에요. 문의는 SNS DM으로 주세요.</p>
        )}
      </section>

      <footer className="site-footer">
        <div className="container">
          <p>배재대학교 중앙동아리 모션 MOTION</p>
          <div style={{ display: "flex", gap: 20 }}>
            <a href="https://www.instagram.com/pcu_motion">Instagram</a>
            <a href="https://x.com/pcu_motion">X</a>
          </div>
        </div>
      </footer>
    </>
  );
}
