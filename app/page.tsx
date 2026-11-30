import type { Metadata } from 'next';
import Link from 'next/link';
import { CASES, OPEN_PAGES, PLACES, pagePath, pageEncodedPath } from '../lib/data';
import { SVC, SVC_ORDER } from '../lib/compose';
import { getPosts, postPath } from '../lib/blog';
import { getQnas, qnaPath } from '../lib/qna';
import { BRAND, BUSINESS, CONTACT, shareMeta, tel } from '../lib/site';
import { faqJsonLd, itemListJsonLd } from '../lib/jsonld';
import { Actions, CaseImg, HeroCta, IconArrow, JsonLd, SectionHead, casesByTag } from '../components/Common';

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

export default function Home() {
  const posts = getPosts().slice(0, 5);
  const qnas = getQnas().slice(0, 6);
  const city = OPEN_PAGES.filter((p) => p.unit === '시');
  const svcLink = (k: string) => city.find((p) => p.service === k);
  const rail = casesByTag('top', 10);
  const dongs = OPEN_PAGES.filter((p) => p.unit !== '시' && p.unit !== '단지' && p.word === '하수구막힘');
  const isEup = (k: string) => /[읍면]$/.test(k);
  const A = PLACES['원주'].apt;

  return (
    <main>
      <JsonLd data={[faqJsonLd(FAQ), itemListJsonLd(city.slice(0, 30).map((p) => ({ name: p.kw, path: pageEncodedPath(p) })))]} />

      <section className="dd-hero">
        <div className="wrap dd-grid">
          <div className="dd-tx">
            <p className="dd-eyebrow">원주시 단계동 · 원주 동 지역과 읍·면 방문</p>
            <h1><span>원주 하수구·변기·싱크대 막힘</span>{' '}<span className="hero-sub">원인을 확인하고 뚫습니다</span></h1>
            <p className="dd-lead">{BRAND}는 내시경으로 배관 안을 확인한 뒤 석션·스케일링·고압세척 가운데 맞는 방법을 골라 작업합니다.</p>
            <div className="dd-call">
              <small>전화 문의</small>
              <a className="dd-num" href={tel}>{CONTACT.phone}</a>
              <HeroCta />
              <ul className="dd-ticks"><li>내시경으로 원인 확인</li><li>24시간 운영</li><li>작업 뒤 배수 확인</li></ul>
            </div>
          </div>
          <div className="dd-ph"><img src="/brand/staff-van-thumbsup.webp" alt={`${BRAND} 홍보 이미지 - 차량 옆 내시경 장비와 직원`} width={960} height={960} /></div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <SectionHead no="01" title="이런 증상이면 배관을 확인할 때입니다" sub="블로그 현장 글에 실제로 나온 원인과 작업 방법입니다." />
          <ol className="sym">
            {SYMPTOMS.map((x) => { const ph = casesByTag(x.tag, 1)[0]; const lk = svcLink(x.tag); return (
              <li key={x.t} data-reveal>
                {ph && <CaseImg id={ph.id} />}
                <h3>{x.t}</h3>
                <dl><dt>원인</dt><dd>{x.why}</dd></dl>
                <dl><dt>작업</dt><dd>{x.how}{lk && <><br /><Link href={pagePath(lk)} prefetch={false}>{lk.kw}<IconArrow /></Link></>}</dd></dl>
              </li>
            ); })}
          </ol>
        </div>
      </section>

      <section className="sec sec-mist">
        <div className="wrap">
          <SectionHead no="02" title="하는 작업" sub="묶음마다 원인과 문의 전에 확인할 것을 적었습니다." />
          <div className="ps-head">
            <p>작업 {SVC_ORDER.length}가지 · 옆으로 넘겨 보세요</p>
            <div className="ps-nav"><button type="button" data-scroll="-1" data-target="ps" aria-label="이전 작업"><IconArrow /></button><button type="button" data-scroll="1" data-target="ps" aria-label="다음 작업"><IconArrow /></button></div>
          </div>
          <ol className="pslide" id="ps">
            {SVC_ORDER.map((k) => { const p = svcLink(k); return (
              <li key={k}>
                <Link href={`/service/${k}/`} prefetch={false}><b>{SVC[k].name}</b><span>{SVC[k].one}</span><em>{SVC[k].rooms}</em></Link>
                {p && <Link className="plist-kw" href={pagePath(p)} prefetch={false}>{p.kw}<IconArrow /></Link>}
              </li>
            ); })}
          </ol>
        </div>
      </section>

      <section className="sec band">
        <div className="wrap">
          <SectionHead no="03" title="문의부터 마무리까지" sub="블로그에 적은 작업 순서입니다." />
          <ol className="flow4">
            {FLOW.map((x, i) => <li key={x.t} data-reveal><span>{String(i + 1).padStart(2, '0')}</span><h3>{x.t}</h3><p>{x.d}</p></li>)}
          </ol>
        </div>
      </section>

      {rail.length > 0 && <section className="sec">
        <div className="wrap">
          <SectionHead no="04" title="현장에서 찍은 작업 사진" sub="내시경 화면과 작업 전후 모습입니다." />
          <div className="rail" data-reveal>
            {rail.map((c) => <figure key={c.id}><CaseImg id={c.id} /><figcaption><b>{c.space}</b>{c.where}</figcaption></figure>)}
          </div>
          <p className="more-line"><Link href="/cases/" prefetch={false}>작업 사진 {CASES.length}장 전체 보기<IconArrow /></Link></p>
        </div>
      </section>}

      <section className="sec sec-mist">
        <div className="wrap dd-about" data-reveal>
          <figure><img src="/brand/staff-van-front.webp" alt={`${BRAND} 홍보 이미지 - 차량 앞에 선 직원`} width={960} height={960} loading="lazy" /><figcaption>직원과 차량 이미지는 홍보용으로 만든 이미지입니다.</figcaption></figure>
          <div>
            <h2>원주시 단계동에서<br />원주 전 지역을 방문합니다</h2>
            <p>{BRAND}는 원주에 사업장을 둔 배관청소 업체입니다. 막힌 곳을 뚫는 일과 함께 배관 세척, 싱크대 수전·변기 물탱크 부속·배수통 교체를 합니다.</p>
            <p>블로그에 현장 글을 계속 올리고 있어, 문의 전에 비슷한 증상의 작업 과정을 미리 볼 수 있습니다.</p>
            <dl>
              <div><dt>상호</dt><dd>{BUSINESS.name} (사업자등록 상호 {BUSINESS.legalName})</dd></div>
              <div><dt>대표</dt><dd>{BUSINESS.owner}</dd></div>
              <div><dt>사업자등록번호</dt><dd>{BUSINESS.regNo}</dd></div>
              <div><dt>사업장</dt><dd>{BUSINESS.region} {BUSINESS.streetAddress} ({BUSINESS.dong})</dd></div>
            </dl>
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <SectionHead no="05" title="지역·단지별 안내" sub={A ? `K-apt 기준 원주 아파트 단지 ${A.count}곳의 준공 연도와 세대 수를 함께 적었습니다.` : undefined} />
          <div className="acc" data-reveal>
            <details open>
              <summary><b>동 지역</b><small>{dongs.filter((p) => !isEup(p.place)).length}곳</small><i /></summary>
              <p className="alinks">{dongs.filter((p) => !isEup(p.place)).map((p) => <Link key={p.slug} href={pagePath(p)} prefetch={false}>{p.kw}</Link>)}</p>
            </details>
            <details>
              <summary><b>읍·면 지역</b><small>{dongs.filter((p) => isEup(p.place)).length}곳</small><i /></summary>
              <p className="alinks">{dongs.filter((p) => isEup(p.place)).map((p) => <Link key={p.slug} href={pagePath(p)} prefetch={false}>{p.kw}</Link>)}</p>
            </details>
            <details>
              <summary><b>원주 작업별</b><small>{city.length}가지</small><i /></summary>
              <p className="alinks">{city.map((p) => <Link key={p.slug} href={pagePath(p)} prefetch={false}>{p.kw}</Link>)}</p>
            </details>
          </div>
          <p className="more-line"><Link href="/area/" prefetch={false}>지역·단지 전체 보기<IconArrow /></Link></p>
        </div>
      </section>

      <section className="sec sec-mist" id="faq">
        <div className="wrap faq2">
          <div className="faq2-side">
            <SectionHead no="06" title="자주 묻는 질문" />
            {qnas.length > 0 && <><p className="qline-h">질문별 자세한 답</p><ul className="qline">{qnas.map((x) => <li key={x.slug}><Link href={qnaPath(x)} prefetch={false}>{x.q}<IconArrow /></Link></li>)}</ul></>}
            {posts.length > 0 && <><p className="qline-h">하수구·배관 궁금증 글</p><ul className="qline">{posts.map((x) => <li key={x.slug}><Link href={postPath(x)} prefetch={false}>{x.title}<IconArrow /></Link></li>)}</ul></>}
          </div>
          <div className="faq faq-line">
            {FAQ.map((f) => <details key={f.q} data-reveal><summary>{f.q}<i /></summary><p>{f.a}</p></details>)}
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
