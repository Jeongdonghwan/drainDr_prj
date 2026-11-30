// 메인 히어로 시안 두 가지 (2026-11-30) — A: 오늘의홈스토리.com 방식(남색 현장 사진 + 전화 패널), B: 하수구원킬케어.com 방식(밝은 바탕 + 질문·답 세 줄 + 직원 이미지)
// h = false 이면 제목을 h1 이 아니라 p 로 그린다(시안 비교 페이지에서 h1 이 둘이 되지 않게).
import { BRAND, BLOG, CONTACT, KAKAO, tel } from '../lib/site';
import { CaseImg, IconChat, IconDoc, IconPhone, Svg } from './Common';

const Check = () => <Svg d="M5 12.5l4.5 4.5L19 7.5" size={16} />;
const IconClock = () => <Svg d="M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z" size={26} />;
const IconEye = () => <Svg d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" size={26} />;
const IconNote = () => <Svg d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6M8 13h8M8 17h5" size={26} />;

const Title = ({ h, cls, children }: { h: boolean; cls: string; children: React.ReactNode }) => (h ? <h1 className={cls}>{children}</h1> : <p className={cls}>{children}</p>);

export const HeroA = ({ h = true }: { h?: boolean }) => (
  <section className="hx">
    <div className="hx-bg"><CaseImg id="w022" lazy={false} /></div>
    <div className="wrap hx-grid">
      <div>
        <p className="hx-kw"><span>하수구막힘</span><span>변기막힘</span><span>싱크대막힘</span></p>
        <Title h={h} cls="hx-h"><span>원주 하수구·변기·싱크대 막힘</span>{' '}<span className="hero-sub">원인부터 찾고 뚫습니다</span></Title>
        <p className="hx-lead">{BRAND}는 내시경으로 배관 안을 확인한 뒤 관통기·석션·스케일링·고압세척 가운데 맞는 방법으로 작업합니다.</p>
        <p className="hx-btns">
          <a className="bt bt-fill" href={tel}><IconPhone /><span>전화 상담</span></a>
          <a className="bt bt-line" href="#cost"><span>비용 안내 보기</span></a>
        </p>
      </div>
      <div className="hx-panel">
        <small>24시간 운영</small>
        <a className="hx-num" href={tel}>{CONTACT.phone}</a>
        <p>지금 막혔다면 <b>바로 전화</b> 주세요.<br />증상을 말씀하시면 방문 시간을 정합니다.</p>
        <ul><li><Check />24시간 문의</li><li><Check />내시경 원인 확인</li><li><Check />석션·스케일링·고압세척</li><li><Check />작업 뒤 배수 확인</li></ul>
        <a className="bt bt-kakao" href={KAKAO} target="_blank" rel="noopener noreferrer"><IconChat /><span>카카오톡 채널 상담</span></a>
      </div>
    </div>
  </section>
);

// 질문은 문의 때 실제로 나오는 말, 답은 업체가 확인해 준 사실(24시간 운영)과 블로그에 적힌 작업 방식만
const QA = [
  { i: <IconClock />, q: '밤인데 지금 문의해도 되나요', a: <><b>24시간 운영</b> 전화·카카오톡 문의</> },
  { i: <IconNote />, q: '금액이 얼마나 나올지 걱정됩니다', a: <><b>현장 확인 뒤</b> 작업 방법과 금액 안내</> },
  { i: <IconEye />, q: '전에 뚫었는데 또 막혔습니다', a: <><b>내시경으로 원인 확인</b> 뒤 작업</> },
];

export const HeroB = ({ h = true }: { h?: boolean }) => (
  <section className="hb">
    <span className="hb-ghost" aria-hidden="true">DRAIN<br />DOCTOR</span>
    <div className="wrap hb-grid">
      <div className="hb-tx">
        <p className="hb-quote">막힌 하수구·변기·싱크대, 원인을 모르면 또 막힙니다</p>
        <Title h={h} cls="hb-h"><span>원주 하수구·변기·싱크대 막힘</span>{' '}<span className="hero-sub"><em>원인부터</em> 찾고 뚫습니다</span></Title>
        <ul className="hb-qa">
          {QA.map((x) => <li key={x.q}><i>{x.i}</i><span><small>“{x.q}”</small><strong>{x.a}</strong></span></li>)}
        </ul>
        <p className="hb-btns">
          <a className="hb-call" href={tel}><IconPhone /><span><small>전화 상담 · 24시간</small><b>{CONTACT.phone}</b></span></a>
          <a className="hb-kakao" href={KAKAO} target="_blank" rel="noopener noreferrer"><IconChat /><span>카카오톡 상담</span></a>
        </p>
      </div>
      <figure className="hb-ph">
        <img src="/brand/staff-van-front.webp" alt={`${BRAND} 홍보 이미지 - 차량 앞에 선 직원`} width={960} height={960} />
        <figcaption>홍보용으로 만든 이미지입니다</figcaption>
      </figure>
    </div>
    <p className="hb-side">
      <a href={BLOG} target="_blank" rel="noopener noreferrer" className="s-blog"><IconDoc /><span>블로그<br />작업 글</span></a>
      <a href={tel} className="s-call"><IconPhone /><span>전화<br />상담</span></a>
      <a href={KAKAO} target="_blank" rel="noopener noreferrer" className="s-kakao"><IconChat /><span>카카오톡<br />상담</span></a>
    </p>
  </section>
);
