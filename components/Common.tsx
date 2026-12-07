// 공통 UI — 이모지 없이 선 아이콘, 각진 버튼. 사진은 업체가 준 현장 사진(data/cases.json)과 홍보 이미지(public/brand).
import Link from 'next/link';
import { BRAND, CONTACT, BUSINESS, BLOG, KAKAO, UPDATED, SERVICE_AREAS, tel } from '../lib/site';
import { CASES, Case } from '../lib/data';

export const JsonLd = ({ data }: { data: object | object[] }) => (
  <>{(Array.isArray(data) ? data : [data]).map((d, i) => <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(d).replace(/</g, '\\u003c') }} />)}</>
);

export const Svg = ({ d, size = 18 }: { d: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);
export const IconPhone = () => <Svg d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />;
export const IconArrow = () => <Svg d="M5 12h14M13 6l6 6-6 6" size={16} />;
export const IconPin = () => <Svg d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" />;
export const IconDoc = () => <Svg d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6M8 13h8M8 17h5" size={17} />;

export const IconChat = () => <Svg d="M21 11.5a8.4 8.4 0 0 1-9 8.3 9.6 9.6 0 0 1-3.3-.6L3 21l1.6-4.5A8 8 0 0 1 3 11.5a8.4 8.4 0 0 1 9-8.3 8.4 8.4 0 0 1 9 8.3z" />;
// 버튼 두 개: 전화(주 행동) · 카카오톡 채널(보조)
export const HeroCta = () => (
  <div className="hero-cta">
    <a className="hc-call" href={tel}><span className="hc-ico"><IconPhone /></span><span><small>전화 문의</small><b>{CONTACT.phone}</b></span></a>
    <a className="hc-sms" href={KAKAO} target="_blank" rel="noopener noreferrer"><span className="hc-ico"><IconChat /></span><b>카카오톡 상담</b></a>
  </div>
);

// 본문 버튼 묶음 — 전화 슬랩 + 보조 텍스트 링크
export const Actions = ({ blog = false, children }: { blog?: boolean; children?: React.ReactNode }) => (
  <div className="actions">
    <HeroCta />
    {children}
    {blog && <a className="btn-text" href={BLOG} target="_blank" rel="noopener noreferrer"><IconDoc /><span>블로그 작업 글 보기</span></a>}
  </div>
);

export const CaseImg = ({ id, className, lazy = true }: { id: string; className?: string; lazy?: boolean }) => {
  const k = CASES.find((x) => x.id === id);
  if (!k) return null;
  return <img src={`/img/${id}.webp`} className={className} alt={`${BRAND} 작업 사진 - ${k.where} ${k.space}`} width={k.w} height={k.h} loading={lazy ? 'lazy' : undefined} />;
};
// 태그로 사진 고르기 (tags = 상품 묶음 키 또는 'top')
export const casesByTag = (tag: string, n = 99): Case[] => CASES.filter((c) => c.tags.includes(tag)).slice(0, n);

// 페이지 최상단 사진 — 'top' 태그 사진 가운데 슬러그 해시로. 상품 묶음(tag)이 맞는 사진이 있으면 그 안에서
const FIXED: Record<string, string> = { about: 'w027', area: 'w112', cases: 'w016' };  // 고정 페이지는 사람이 고른 거실 사진
export const pickPhoto = (seed: string, tag?: string) => {
  if (FIXED[seed]) return FIXED[seed];
  const tops = casesByTag('top');
  const fit = tag ? tops.filter((c) => c.tags.includes(tag)) : [];
  const pool = fit.length ? fit : tops.length ? tops : CASES;
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  return pool.length ? pool[h % pool.length].id : '';
};
export const PhotoTop = ({ photo, children, className = '' }: { photo: string; children: React.ReactNode; className?: string }) => (
  <section className={`ptop ${className}`}>
    <div className="ptop-bg"><CaseImg id={photo} lazy={false} /></div>
    <div className="wrap ptop-in">{children}</div>
  </section>
);

export const SectionHead = ({ no, title, sub }: { no?: string; title: string; sub?: string }) => (
  <header className="sh sh-left" data-reveal>
    {no && <span className="sh-no">{no}</span>}
    <h2>{title}</h2>
    {sub && <p>{sub}</p>}
  </header>
);

// 로고: 업체가 준 방패 심볼(public/brand/mark.png)
export const LogoMark = () => <img src="/brand/mark.png" alt={`${BRAND} 로고`} width={40} height={40} className="logo-img" />;

const NAV = [['/service/', '작업 안내'], ['/cases/', '작업 사진'], ['/qna/', 'Q&A'], ['/area/', '지역·단지']] as const;

export const Header = () => (
  <header className="site-header">
    <div className="wrap header-inner">
      <Link href="/" className="logo" aria-label={`${BRAND} 홈`} prefetch={false}>
        <LogoMark />
        <span className="logo-text"><b>{BRAND}</b><small>원주 하수구 · 변기 · 싱크대 막힘</small></span>
      </Link>
      <nav className="nav" aria-label="주 메뉴">
        {NAV.map(([h, t]) => <Link key={h} href={h} className="hide-m" prefetch={false}>{t}</Link>)}
        <a href={tel} className="nav-call" aria-label={`전화 ${CONTACT.phone}`}><IconPhone /><span>{CONTACT.phone}</span></a>
      </nav>
    </div>
    <nav className="wrap nav-m" aria-label="모바일 메뉴">
      {NAV.map(([h, t]) => <Link key={h} href={h} prefetch={false}>{t}</Link>)}
    </nav>
    <div className="area-strip"><p className="wrap"><b>출장 지역</b>{SERVICE_AREAS.map(([g, c]) => <span key={g}><em>{g}</em>{c.join(' · ')}</span>)}</p></div>
  </header>
);

export const Footer = () => (
  <footer className="site-footer">
    <div className="wrap foot-grid">
      <div>
        <strong className="foot-brand">{BRAND}</strong>
        <p>하수구막힘 · 변기막힘 · 싱크대막힘 · 배수구막힘 · 냄새 · 고압세척·내시경 · 수전·변기부속 교체<br />출장 지역 {SERVICE_AREAS.map(([g, c]) => `${g} ${c.join('·')}`).join(' / ')}</p>
        <p><Link href="/about/" prefetch={false}>소개</Link> · <Link href="/service/" prefetch={false}>작업 안내</Link> · <Link href="/qna/" prefetch={false}>자주 묻는 질문</Link> · <Link href="/area/" prefetch={false}>지역·단지 안내</Link> · <Link href="/cases/" prefetch={false}>작업 사진</Link> · <Link href="/blog/" prefetch={false}>블로그</Link> · <a href="/rss.xml">RSS</a></p>
        <p><a href={BLOG} target="_blank" rel="noopener noreferrer">네이버 블로그</a> · <a href={KAKAO} target="_blank" rel="noopener noreferrer">카카오톡 채널</a></p>
      </div>
      <ul className="foot-info">
        <li><span>상호</span>{BUSINESS.name} (사업자등록 상호 {BUSINESS.legalName})</li>
        <li><span>대표</span>{BUSINESS.owner} · 사업자등록번호 {BUSINESS.regNo}</li>
        <li><span>주소</span>{BUSINESS.region} {BUSINESS.streetAddress} ({BUSINESS.dong})</li>
        <li><span>전화</span><a href={tel}>{CONTACT.phone}</a></li>
        <li><span>문의</span>{CONTACT.hours}</li>
      </ul>
    </div>
    <div className="wrap foot-bottom">© {new Date().getFullYear()} {BRAND} · 최종 수정 <time dateTime={UPDATED}>{UPDATED}</time> · 문의 때 받은 주소·연락처는 방문과 작업 안내에만 씁니다.</div>
  </footer>
);

// 하단 고정 바 — 맨 위와 같은 두 버튼
export const StickyBar = () => (
  <div className="sticky-bar"><HeroCta /></div>
);
