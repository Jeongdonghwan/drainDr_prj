// 사이트 설정 — 연락처·도메인은 이 파일만 고치면 전 페이지에 반영된다.
// 근거: 사용자가 준 사업자등록증(2026-06-29 발급), 전화·카카오톡 채널·블로그 주소(2026-11-30), source/FACTS.md(블로그 leesh3261).
// 2026-11-30 사용자 확인: 24시간 운영(표기함), 누수 작업 함. 애프터서비스 안내는 사이트에 적지 않는다.

export const SITE_URL = process.env.SITE_URL || 'https://draindoctor.co.kr'; // scripts/build_pages.py·data/drip.json 도 같은 값
export const BRAND = '배관닥터';
export const SITE_NAME = `${BRAND} | 원주 하수구·변기·싱크대 막힘`;

export const BLOG = 'https://blog.naver.com/leesh3261';
export const KAKAO = 'https://pf.kakao.com/_MpANX/chat';

export const CONTACT = {
  phone: '010-2812-2091',
  hours: '24시간 운영 · 전화·카카오톡 채널 문의',
};

export const BUSINESS = {
  name: '배관닥터',
  legalName: '하수구막힘',          // 사업자등록증 상호
  owner: '이승헌',
  regNo: '548-03-03403',
  type: '서비스업 · 배관청소',
  region: '강원특별자치도 원주시',
  locality: '원주시',
  streetAddress: '봉화서부로 26',     // 사업장 소재지(단계동). 동·호수는 화면에 적지 않는다
  dong: '단계동',
};

// 순차 오픈: 이 묶음 이하의 페이지만 빌드·사이트맵·내부링크에 포함된다 (data/drip.json: 오픈일부터 2일마다 한 묶음, 4묶음)
import drip from '../data/drip.json';
const kstToday = (process.env.BUILD_DATE || new Date(Date.now() + 9 * 3600e3).toISOString()).slice(0, 10);
export const OPEN_WAVE = Number(process.env.OPEN_WAVE) ||
  Math.max(1, Math.min(drip.maxWave, Math.floor((Date.parse(kstToday) - Date.parse(drip.launch)) / 864e5 / drip.everyDays) + 1));

export const UPDATED = '2026-12-08'; // 본문 개정일 — 본문·title·h1 을 바꾼 날 올린다(sitemap lastmod·화면 '최종 수정'·dateModified 가 여기서 나온다)
export const MERGE_VARIANTS = true;

// 출장 지역 — 사용자 지정(2026-12-08). 머리말 띠·푸터·LocalBusiness areaServed 가 여기서 나온다
export const SERVICE_AREAS: [string, string[]][] = [
  ['경기', ['평택', '수원', '화성', '양평', '여주', '이천']],
  ['충남', ['천안', '아산', '당진', '서산', '홍성']],
  ['강원', ['원주', '춘천', '평창', '홍천', '횡성']],
  ['충북', ['제천', '충주', '음성', '진천', '단양']],
];

export const tel = `tel:${CONTACT.phone.replace(/[^0-9]/g, '')}`;
export const absUrl = (path: string) => `${SITE_URL}${path}`;

// title: `{키워드} {h1 수식어} | {상호}` — 40자를 넘으면 상호를 빼고, 그래도 넘으면 수식어도 뺀다(composer-patterns §5-3)
export const kwTitle = (kw: string, sub: string) => {
  const h = sub && `${kw} ${sub}`.length <= 40 ? `${kw} ${sub}` : kw;
  return `${h} | ${BRAND}`.length <= 40 ? `${h} | ${BRAND}` : h;
};

// og·트위터 카드: public/og/<key>.jpg (scripts/make_og.py 로 생성)
export const shareMeta = (key: string, alt: string, o: { title?: string; description?: string; url?: string } = {}) => {
  const images = [{ url: `${SITE_URL}/og/${encodeURIComponent(key)}.jpg`, width: 1200, height: 630, alt }];
  return {
    openGraph: { type: 'website' as const, siteName: BRAND, locale: 'ko_KR', ...o, images },
    twitter: { card: 'summary_large_image' as const, title: o.title, description: o.description, images },
  };
};

// 서치어드바이저(네이버)·서치콘솔(구글) 소유확인 — content 값만 (도메인 등록 뒤 받기)
export const NAVER_VERIFY = 'e7758b307e980f29f9ddae9fba2540680965589b';
export const GOOGLE_VERIFY = '8OimLPLVpYpLkbh3Ic31iiEVWS40lrtIbmrvmJABpKk';
