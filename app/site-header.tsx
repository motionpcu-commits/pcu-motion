import Link from "next/link";

// 모든 페이지 위쪽에 나오는 메뉴
export default function SiteHeader({ variant = "public" }: { variant?: "public" | "members" }) {
  return (
    <header className="site-header">
      <nav className="container">
        <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
          <Link href="/" className="logo">MOTION</Link>
          {variant === "members" && <span className="eyebrow" style={{ fontSize: 14 }}>부원 공간</span>}
        </div>
        {variant === "public" ? (
          <div className="nav-links">
            <Link href="/#about">소개</Link>
            <Link href="/#activities">활동</Link>
            <Link href="/#calendar">연간 일정</Link>
            <Link href="/#join">가입 안내</Link>
            <Link href="/members" className="pill">부원 공간</Link>
          </div>
        ) : (
          <div className="nav-links">
            <Link href="/members#notice">공지</Link>
            <Link href="/members#schedule">일정</Link>
            <Link href="/members#docs">서류함</Link>
            <Link href="/members#server">게임 서버</Link>
            <form action="/auth/signout" method="post">
              <button type="submit" className="btn btn-ghost btn-small">로그아웃</button>
            </form>
          </div>
        )}
      </nav>
    </header>
  );
}
