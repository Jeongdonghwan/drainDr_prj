import type { Metadata } from 'next';
import { HeroA, HeroB } from '../../components/Hero';

// 히어로 시안 비교용 임시 페이지 — 검색에 나오지 않게 하고(사이트맵에도 없음), 시안이 정해지면 지운다.
export const metadata: Metadata = { title: '히어로 시안 A·B', robots: { index: false, follow: false } };

export default function Sian() {
  return (
    <main>
      <h1 className="sian-bar">시안 A — 오늘의홈스토리 방식 (남색 현장 사진 + 전화 패널)</h1>
      <HeroA h={false} />
      <p className="sian-bar">시안 B — 하수구원킬케어 방식 (밝은 바탕 + 질문·답 세 줄 + 직원 이미지)</p>
      <HeroB h={false} />
    </main>
  );
}
