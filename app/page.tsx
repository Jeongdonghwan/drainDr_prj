import type { Metadata } from 'next';
import Link from 'next/link';
import { CASES, OPEN_PAGES, PLACES, pagePath, pageEncodedPath } from '../lib/data';
import { SVC, SVC_ORDER } from '../lib/compose';
import { getPosts, postPath } from '../lib/blog';
import { getQnas, qnaPath } from '../lib/qna';
import { BRAND, BUSINESS, CONTACT, KAKAO, shareMeta, tel } from '../lib/site';
import { faqJsonLd, itemListJsonLd } from '../lib/jsonld';
import { Actions, CaseImg, IconArrow, IconChat, IconPhone, JsonLd, Svg, casesByTag } from '../components/Common';

const HOME_TITLE = `${BRAND} | 원주 하수구막힘·변기막힘·싱크대막힘`;
const HOME_DESC = '원주 하수구·변기·싱크대 막힘과 역류, 배수구 냄새, 배관 내시경·고압세척, 수전·변기부속 교체. 원인을 확인한 뒤 작업합니다.';
export const metadata: Metadata = {
  title: HOME_TITLE,
  description: HOME_DESC,
  alternates: { canonical: '/', types: { 'application/rss+xml': '/rss.xml' } },
  ...shareMeta('home', `${BRAND} 원주 하수구·변기·싱크대 막힘`, { title: HOME_TITLE, description: HOME_DESC, url: '/' }),
};

// 근거: source/FACTS.md (블로그 현장 글에 적힌 원인·방법). 숫자·보장 표현 없음.
const SYMPTOMS = [
  { tag: '싱크대', t: '싱크대 물이 천천히 내려간다', why: '배관 벽에 붙은 기름때와 기름 슬러지, 주름관 안에 쌓인 음식물이 흔한 원인입니다.', how: '내시경으로 확인한 뒤 회전 장비로 벽면을 긁어내는 스케일링을 하고, 주름관은 청소하거나 교체합니다.' },
  { tag: '변기', t: '변기 물이 차오르거나 내려가지 않는다', why: '휴지를 많이 쓴 경우와 물티슈, 장난감·뚜껑처럼 물에 녹지 않는 이물질이 걸린 경우로 나뉩니다.', how: '풀리는 것은 관통기로 풀고, 녹지 않는 이물질은 석션으로 꺼냅니다. 변기를 떼어 내는 것은 석션으로 빠지지 않을 때만 합니다.' },
  { tag: '하수구', t: '바닥 배수구나 세탁실에서 물이 올라온다', why: 'P트랩 부근에 걸린 이물질이거나, 메인 배관과 건물 밖 오수받이 쪽이 막힌 경우입니다.', how: '내시경으로 위치를 확인하고 석션·스케일링을 합니다. 실내에서 풀리지 않으면 오수받이를 열어 작업합니다.' },
  { tag: '냄새', t: '배수구에서 냄새가 올라온다', why: '트랩에 고인 물이 마르거나 이물질이 낀 경우, 배관 안 오염물, 연결부 틈이 원인으로 꼽힙니다.', how: '배수통, 연결부, 배관 내부 순서로 확인합니다. 무조건 막아 버리지 않고 배수가 되는 구조인지부터 봅니다.' },
];

const FAQ = [
  { q: '금액은 얼마인가요?', a: '현장을 확인한 뒤에 안내합니다. 변기를 떼어 내야 하는지, 배관 길이, 막힌 정도, 스케일링·고압세척이 필요한지에 따라 달라져 사이트에는 금액을 적지 않았습니다.' },
  { q: '원주 어디까지 방문하나요?', a: '원주 동 지역과 문막읍, 면 지역을 방문합니다. 블로그에는 무실동·단계동·태장동과 지정면·신림면 등의 현장 글이 올라와 있습니다.' },
  { q: '내시경은 꼭 넣어야 하나요?', a: '아닙니다. 원인이 분명하고 간단한 막힘까지 무조건 내시경을 넣는 것은 아닙니다. 눈으로 알기 어렵거나 다시 막히는 경우에 배관 안을 확인합니다.' },
  { q: '변기를 꼭 떼어 내야 하나요?', a: '대부분은 아닙니다. 휴지는 관통기로, 이물질은 석션으로 먼저 작업하고, 그래도 빠지지 않을 때만 변기를 떼어 냅니다.' },
  { q: '한 번 뚫으면 다시 안 막히나요?', a: '배관 기울기나 구조, 오래된 배관 상태에 따라 다시 막힐 수 있습니다. 작업하면서 본 배관 상태를 그대로 말씀드립니다.' },
  { q: '밤이나 주말에도 문의할 수 있나요?', a: '할 수 있습니다. 24시간 운영하며 밤과 주말에도 전화와 카카오톡 채널로 문의를 받습니다. 방문 시간은 통화하면서 정합니다.' },
];

const FLOW = [
  { t: '문의', d: '전화나 카카오톡 채널로 막힌 곳과 증상을 알려 주시면 방문 시간을 정합니다.' },
  { t: '원인 확인', d: '물이 내려가는 상태를 보고, 필요하면 내시경으로 배관 안을 확인합니다.' },
  { t: '작업', d: '관통기·석션·스케일링·고압세척 가운데 현장에 맞는 방법으로 작업합니다.' },
  { t: '배수 확인', d: '물을 충분히 흘려 내려가는 속도와 연결부를 확인하고 마칩니다.' },
];

// 가운데 정렬 구역 머리: 번호 — 작은 이름 / 큰 제목(강조 부분 파랑) / 설명
const Head = ({ no, label, a, em, b, sub }: { no: string; label: string; a?: string; em: string; b?: string; sub?: string }) => (
  <header className="hd" data-reveal>
    <p className="hd-no"><b>{no}</b><i />{label}</p>
    <h2>{a}{a && ' '}<em>{em}</em>{b && ' '}{b}</h2>
    {sub && <p className="hd-sub">{sub}</p>}
  </header>
);
const Check = () => <Svg d="M5 12.5l4.5 4.5L19 7.5" size={16} />;
// 서비스 타일 배경 사진(현장 사진) — 없는 묶음은 남색 바탕
const TILE_PHOTO: Record<string, string> = { 하수구: 'w021', 변기: 'w027', 싱크대: 'w056', 배수구: 'w016', 냄새: 'w124', 세척: 'w007', 교체: 'w029', 누수: 'w040' };
const WAYS = [
  { t: '24시간', d: '밤과 주말에도 전화·카카오톡 채널로 문의를 받습니다' },
  { t: '내시경', d: '눈으로 알기 어려우면 배관 안을 화면으로 확인합니다' },
  { t: '관통기', d: '휴지처럼 물에 풀리는 것은 밀어서 풉니다' },
  { t: '석션', d: '물에 녹지 않는 이물질은 빨아들여 꺼냅니다' },
  { t: '스케일링', d: '배관 벽에 붙은 기름때를 회전 장비로 긁어냅니다' },
  { t: '고압세척', d: '메인 배관과 오수받이 쪽은 물의 압력으로 씻어 냅니다' },
];
const COST = [
  { t: '막힌 위치', d: '가까운 배수구인지, 메인 배관이나 오수받이 쪽인지' },
  { t: '배관 길이', d: '장비가 들어가야 하는 거리' },
  { t: '막힌 정도', d: '스케일링·고압세척이 필요한지' },
  { t: '변기 탈거', d: '석션으로 빠지지 않아 떼어 내야 하는지' },
];

export default function Home() {
  const posts = getPosts().slice(0, 5);
  const qnas = getQnas().slice(0, 6);
  const city = OPEN_PAGES.filter((p) => p.unit === '시');
  const svcLink = (k: string) => city.find((p) => p.service === k);
  const shots = casesByTag('top', 12).filter((c) => !Object.values(TILE_PHOTO).includes(c.id)).slice(0, 3);
  const dongs = OPEN_PAGES.filter((p) => p.unit !== '시' && p.unit !== '단지' && p.word === '하수구막힘');
  const A = PLACES['원주'].apt;

  return (
    <main>
      <JsonLd data={[faqJsonLd(FAQ), itemListJsonLd(city.slice(0, 30).map((p) => ({ name: p.kw, path: pageEncodedPath(p) })))]} />

      <section className="hx">
        <div className="hx-bg"><img src="/brand/staff-sink-camera.webp" alt={`${BRAND} 홍보 이미지 - 싱크대 아래 배관에 내시경을 넣는 직원`} width={960} height={960} /></div>
        <div className="wrap hx-grid">
          <div>
            <p className="hx-kw"><span>하수구막힘</span><span>변기막힘</span><span>싱크대막힘</span></p>
            <h1><span>원주 하수구·변기·싱크대 막힘</span>{' '}<span className="hero-sub">원인부터 찾고 뚫습니다</span></h1>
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

      <section className="sx sx-pale">
        <div className="wrap ev">
          <div data-reveal>
            <p className="chip">24시간 운영 · 원주 전 지역 방문</p>
            <h2>막힌 배관, <em>화면으로 확인하고</em> 작업합니다</h2>
            <p className="ev-lead">배관 속은 들여다봐야 원인을 압니다. 전화로는 대략의 범위까지 말씀드리고, 작업 방법과 금액은 현장을 확인한 뒤에 안내합니다.</p>
            <ul className="ev-list">
              <li><b>내시경으로 위치 확인</b><span>작업 전과 작업 뒤에 배관 안을 다시 봅니다</span></li>
              <li><b>현장에 맞는 장비 선택</b><span>관통기·석션·스케일링·고압세척 가운데 고릅니다</span></li>
              <li><b>물을 흘려 마무리 확인</b><span>내려가는 속도와 연결부를 확인하고 마칩니다</span></li>
            </ul>
          </div>
          <figure className="ev-ph" data-reveal>
            <img src="/brand/staff-van-thumbsup.webp" alt={`${BRAND} 홍보 이미지 - 차량 옆 내시경 장비와 직원`} width={960} height={960} loading="lazy" />
            <span className="ev-in"><CaseImg id="w003" /><b>내시경 화면</b></span>
            <figcaption>직원·차량 이미지는 홍보용으로 만든 이미지입니다.</figcaption>
          </figure>
        </div>
      </section>

      <section className="sx">
        <div className="wrap">
          <Head no="01" label="증상 자가 진단" a="이런 증상이 있다면" em="배관 막힘" b="신호입니다" sub="증상마다 원인이 다릅니다. 블로그 현장 글에 실제로 나온 원인과 작업입니다." />
          <ol className="sc">
            {SYMPTOMS.map((x, i) => { const ph = casesByTag(x.tag, 1)[0]; const lk = svcLink(x.tag); return (
              <li key={x.t} data-reveal>
                <div className="sc-ph">{ph && <CaseImg id={ph.id} />}<b>{String(i + 1).padStart(2, '0')}</b></div>
                <h3>{x.t}</h3>
                <div className="sc-why"><i>원인</i><p>{x.why}</p></div>
                <div className="sc-how"><i>작업</i><p>{x.how}</p>{lk && <Link href={pagePath(lk)} prefetch={false}>{lk.kw}<IconArrow /></Link>}</div>
              </li>
            ); })}
          </ol>
        </div>
      </section>

      <section className="sx sx-pale">
        <div className="wrap">
          <Head no="02" label="작업 안내" a="하수구막힘·변기막힘·싱크대막힘" em="작업 안내" sub="항목을 누르면 원인과 작업 방식, 문의 전에 확인할 것을 볼 수 있습니다." />
          <ul className="tl" data-reveal>
            {SVC_ORDER.map((k, i) => { const kp = svcLink(k); return (
              <li key={k} className={TILE_PHOTO[k] ? 'has-ph' : ''}>
                {TILE_PHOTO[k] && <CaseImg id={TILE_PHOTO[k]} />}
                <Link className="tl-a" href={`/service/${k}/`} prefetch={false}>
                  <small>{String(i + 1).padStart(2, '0')}</small>
                  <b>{SVC[k].name}</b>
                  <span>{SVC[k].one}</span>
                  <i><IconArrow /></i>
                </Link>
                {kp && <Link className="tl-kw" href={pagePath(kp)} prefetch={false}>{kp.kw}</Link>}
              </li>
            ); })}
          </ul>
        </div>
      </section>

      <section className="sx sx-dark sx-photo">
        <div className="sx-bg"><CaseImg id="w112" /></div>
        <div className="wrap">
          <Head no="03" label={`${BRAND} 작업 방식`} a="뚫는 것으로 끝내지 않고" em="원인까지" b="찾습니다" sub="세대 배관부터 건물 밖 오수받이까지, 배관 구조에 맞는 장비로 작업합니다." />
          <ul className="wy" data-reveal>{WAYS.map((x) => <li key={x.t}><b>{x.t}</b><span>{x.d}</span></li>)}</ul>
        </div>
      </section>

      <section className="sx" id="cost">
        <div className="wrap">
          <Head no="04" label="비용 안내" a="하수구 막힘 비용은" em="무엇으로" b="달라지나요?" sub="금액은 현장마다 달라 사이트에 숫자를 적지 않았습니다. 현장을 확인한 뒤 작업 방법과 함께 안내합니다." />
          <div className="ct" data-reveal>
            <h3>비용이 달라지는 <em>네 가지</em></h3>
            <ul className="ct-f">{COST.map((x, i) => <li key={x.t}><i>{i + 1}</i><b>{x.t}</b><span>{x.d}</span></li>)}</ul>
            <ol className="ct-s">{FLOW.map((x, i) => <li key={x.t}><i>{String(i + 1).padStart(2, '0')}</i>{x.t}</li>)}</ol>
          </div>
        </div>
      </section>

      <section className="sx sx-dark">
        <div className="wrap">
          <Head no="05" label="진행 순서" a="문의부터" em="배수 확인" b="까지, 네 단계" sub="블로그에 적은 작업 순서 그대로입니다." />
          <ol className="st">{FLOW.map((x, i) => <li key={x.t} data-reveal><i>{String(i + 1).padStart(2, '0')}</i><h3>{x.t}</h3><p>{x.d}</p></li>)}</ol>
        </div>
      </section>

      {shots.length > 0 && <section className="sx sx-pale">
        <div className="wrap">
          <Head no="06" label="현장 기록" em="현장에서 찍은" b="작업 사진" sub="내시경 화면과 빼낸 이물질, 작업 전후 모습입니다. 사진에는 지역을 적지 않았습니다." />
          <ul className="rc">
            {shots.map((c) => <li key={c.id} data-reveal><div className="rc-ph"><CaseImg id={c.id} /><b>{c.tags.find((x) => x !== 'top')}</b></div><h3>{c.space}</h3><p>{c.scene}</p><small>{c.where}</small></li>)}
          </ul>
          <p className="ctr"><Link className="bt bt-ghost" href="/cases/" prefetch={false}><span>작업 사진 {CASES.length}장 전체 보기</span><IconArrow /></Link></p>
        </div>
      </section>}

      <section className="sx sx-dark">
        <div className="wrap ar">
          <div data-reveal>
            <p className="hd-no hd-left"><b>07</b><i />방문 지역</p>
            <h2>원주 동 지역과 읍·면, <em>24시간</em> 문의받습니다</h2>
            <p className="ar-lead">지역을 누르면 그 동네와 아파트 단지별 안내가 나옵니다.</p>
            <dl className="ar-n">
              <div><dt>읍·면·동</dt><dd>25<small>곳</small></dd></div>
              {A && <div><dt>K-apt 아파트 단지</dt><dd>{A.count}<small>곳</small></dd></div>}
              <div><dt>블로그 원주 현장 글</dt><dd>84<small>편</small></dd></div>
            </dl>
          </div>
          <div data-reveal>
            <p className="ar-chips">{dongs.map((p) => <Link key={p.slug} href={pagePath(p)} prefetch={false}>{p.place.replace('원주 ', '')}</Link>)}</p>
            <p><Link className="bt bt-line" href="/area/" prefetch={false}><span>지역·단지 전체 보기</span><IconArrow /></Link></p>
          </div>
        </div>
      </section>

      <section className="sx" id="faq">
        <div className="wrap">
          <Head no="08" label="자주 묻는 질문" em="자주 묻는" b="질문" />
          <div className="faq faq-rd">
            {FAQ.map((f) => <details key={f.q} data-reveal><summary>{f.q}<i /></summary><p>{f.a}</p></details>)}
          </div>
          <div className="acc acc-rd" data-reveal>
            <details>
              <summary><b>원주 작업별 안내</b><small>{city.length}가지</small><i /></summary>
              <p className="alinks">{city.map((p) => <Link key={p.slug} href={pagePath(p)} prefetch={false}>{p.kw}</Link>)}</p>
            </details>
            {qnas.length > 0 && <details>
              <summary><b>질문별 자세한 답</b><small>Q&A</small><i /></summary>
              <p className="alinks">{qnas.map((x) => <Link key={x.slug} href={qnaPath(x)} prefetch={false}>{x.q}</Link>)}<Link className="all" href="/qna/" prefetch={false}>전체 보기<IconArrow /></Link></p>
            </details>}
            {posts.length > 0 && <details>
              <summary><b>하수구·배관 궁금증 글</b><small>블로그</small><i /></summary>
              <p className="alinks">{posts.map((x) => <Link key={x.slug} href={postPath(x)} prefetch={false}>{x.title}</Link>)}<Link className="all" href="/blog/" prefetch={false}>전체 보기<IconArrow /></Link></p>
            </details>}
          </div>
        </div>
      </section>

      <section className="sx sx-pale">
        <div className="wrap dd-about" data-reveal>
          <figure><img src="/brand/staff-van-front.webp" alt={`${BRAND} 홍보 이미지 - 차량 앞에 선 직원`} width={960} height={960} loading="lazy" /><figcaption>직원과 차량 이미지는 홍보용으로 만든 이미지입니다.</figcaption></figure>
          <div>
            <h2>막힌 곳은 뚫고,<br />새는 곳은 고칩니다</h2>
            <p>{BRAND}는 배관청소 업체입니다. 막힌 곳을 뚫는 일과 함께 배관 세척, 누수 확인·수리, 싱크대 수전·변기 물탱크 부속·배수통 교체를 합니다.</p>
            <dl>
              <div><dt>상호</dt><dd>{BUSINESS.name} (사업자등록 상호 {BUSINESS.legalName})</dd></div>
              <div><dt>대표</dt><dd>{BUSINESS.owner}</dd></div>
              <div><dt>사업자등록번호</dt><dd>{BUSINESS.regNo}</dd></div>
              <div><dt>운영</dt><dd>{CONTACT.hours}</dd></div>
            </dl>
          </div>
        </div>
      </section>

      <section className="closing">
        <div className="wrap" data-reveal>
          <h2>작업 문의</h2>
          <p>전화나 카카오톡 채널로 막힌 곳과 증상을 알려 주세요. 현장을 확인한 뒤 작업 방법과 금액을 안내합니다.</p>
          <Actions blog />
        </div>
      </section>
    </main>
  );
}
