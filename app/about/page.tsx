import type { Metadata } from 'next';
import Link from 'next/link';
import { breadcrumbJsonLd } from '../../lib/jsonld';
import { BLOG, KAKAO, BRAND, BUSINESS, CONTACT, UPDATED, shareMeta, tel } from '../../lib/site';
import { Actions, JsonLd, PhotoTop, pickPhoto } from '../../components/Common';

const TITLE = `${BRAND} 소개 | 원주 하수구·변기·싱크대 막힘`;
const DESC = `${BRAND}는 원주시 단계동에 사업장을 둔 배관청소 업체입니다. 내시경으로 원인을 확인하고 석션·스케일링·고압세척으로 작업합니다.`;
export const metadata: Metadata = {
  title: TITLE, description: DESC, alternates: { canonical: '/about/' },
  ...shareMeta('home', `${BRAND} 소개`, { title: TITLE, description: DESC, url: '/about/' }),
};

// 근거: 사업자등록증, source/FACTS.md(블로그에 업체가 적은 내용만)
export default function About() {
  return (
    <main>
      <JsonLd data={breadcrumbJsonLd([{ name: '홈', path: '/' }, { name: '소개', path: '/about/' }])} />
      <PhotoTop photo={pickPhoto('about')} className="page-hero">
        <nav className="crumbs" aria-label="경로"><Link href="/" prefetch={false}>홈</Link><span>/</span><span>소개</span></nav>
        <h1 className="page-title">{BRAND} 소개</h1>
        <p className="page-lead">원주에서 막힌 하수구·변기·싱크대를 뚫고, 배관을 세척하고, 수전과 변기 부속을 교체합니다.</p>
      </PhotoTop>
      <section className="sec">
        <div className="wrap prose">
          <h2>하는 일</h2>
          <p className="prose-p">하수구·변기·싱크대·세면대·욕실 배수구 막힘과 역류, 배수구 냄새, 배관 내시경 확인, 스케일링과 고압세척, 싱크대 수전·변기 물탱크 부속·배수통 교체를 합니다. 블로그 현장 글에 실제로 올린 작업들입니다.</p>
          <h2>작업 방식</h2>
          <p className="prose-p">먼저 물이 내려가는 상태를 보고, 눈으로 알기 어려우면 내시경으로 배관 안을 확인합니다. 그다음 내시경 검사·석션·스케일링·고압세척 가운데 현장에 필요한 방법을 고릅니다. 휴지처럼 풀리는 것은 관통기로, 물에 녹지 않는 이물질은 석션으로 꺼내고, 변기를 떼어 내는 작업은 석션으로 빠지지 않을 때만 합니다. 끝나면 물을 충분히 흘려 배수 속도와 연결부를 확인합니다.</p>
          <h2>사업자 정보와 연락처</h2>
          <p className="prose-p">상호 {BUSINESS.name}(사업자등록 상호 {BUSINESS.legalName}) · 대표 {BUSINESS.owner} · 사업자등록번호 {BUSINESS.regNo} · {BUSINESS.type}</p>
          <p className="prose-p">사업장 {BUSINESS.region} {BUSINESS.streetAddress} ({BUSINESS.dong})</p>
          <p className="prose-p">24시간 운영 · 전화 <a href={tel}>{CONTACT.phone}</a> · <a href={KAKAO} target="_blank" rel="noopener noreferrer">카카오톡 채널</a> · <a href={BLOG} target="_blank" rel="noopener noreferrer">네이버 블로그</a> · <Link href="/cases/" prefetch={false}>작업 사진</Link> · <Link href="/qna/" prefetch={false}>자주 묻는 질문</Link></p>
          <h2>이 사이트의 정보</h2>
          <p className="prose-p">지역·단지 안내에 적은 준공 연도와 세대 수는 K-apt 공동주택관리정보시스템 단지 기본정보(2026.10.26)와 행정안전부 주민등록 세대 통계(2026.09.30)에서 가져왔습니다. 금액은 원인 위치와 필요한 작업에 따라 달라 사이트에 적지 않았고, 현장을 확인한 뒤에 안내합니다. 직원과 차량이 나오는 이미지는 홍보용으로 만든 이미지이고, 작업 사진은 현장에서 찍은 것입니다.</p>
          <p className="x-updated">최종 수정 <time dateTime={UPDATED}>{UPDATED}</time></p>
          <Actions blog />
        </div>
      </section>
    </main>
  );
}
