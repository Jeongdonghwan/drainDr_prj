// 메인 시안 B (2026-11-30) — 하수구원킬케어.com 방식: 밝은 하늘색 바탕, 질문 말풍선 + 전화 띠, 파란 약속 카드 + 네 칸, 하늘색 서비스 카드(버튼 두 개), 글 목록형 현장 기록, 어두운 사진 띠, 밝은 마무리
// 문장·사실은 시안 A(HomeA.tsx)와 같은 자료를 쓴다. 숫자·보장 표현 없음.
import Link from 'next/link';
import { CASES, OPEN_PAGES, PLACES, pagePath, pageEncodedPath } from '../lib/data';
import { SVC, SVC_ORDER } from '../lib/compose';
import { getPosts, postPath } from '../lib/blog';
import { getQnas, qnaPath } from '../lib/qna';
import { BLOG, BRAND, BUSINESS, CONTACT, KAKAO, tel } from '../lib/site';
import { faqJsonLd, itemListJsonLd } from '../lib/jsonld';
import { HeroB } from './Hero';
import { CaseImg, IconArrow, IconChat, IconPhone, JsonLd, casesByTag } from './Common';
import { COST, FAQ, FLOW, SYMPTOMS, TILE_PHOTO } from './HomeA';

const Hd = ({ s, t }: { s: string; t: React.ReactNode }) => <header className="wb-hd" data-reveal><p>{s}</p><h2>{t}</h2></header>;
// 업체가 확인해 준 사실(24시간 운영)과 블로그에 적힌 작업 방식만
const KEEP = [
  { t: '24시간 운영', d: '밤·주말에도 전화·카카오톡 문의' },
  { t: '내시경 원인 확인', d: '알기 어려우면 배관 안을 화면으로' },
  { t: '현장 확인 뒤 금액 안내', d: '작업 방법과 함께 말씀드립니다' },
  { t: '작업 뒤 배수 확인', d: '물을 흘려 속도와 연결부 확인' },
];

export function HomeB({ h = true }: { h?: boolean }) {
  const posts = getPosts().slice(0, 5);
  const qnas = getQnas().slice(0, 6);
  const city = OPEN_PAGES.filter((p) => p.unit === '시');
  const svcLink = (k: string) => city.find((p) => p.service === k);
  const shots = casesByTag('top', 12).slice(0, 6);
  const dongs = OPEN_PAGES.filter((p) => p.unit !== '시' && p.unit !== '단지' && p.word === '하수구막힘');
  const A = PLACES['원주'].apt;

  return (
    <main className="wb">
      <JsonLd data={[faqJsonLd(FAQ), itemListJsonLd(city.slice(0, 30).map((p) => ({ name: p.kw, path: pageEncodedPath(p) })))]} />

      <HeroB h={h} />

      <section className="wb-s">
        <div className="wrap">
          <Hd s="막힘 문의 전에 많이 묻는 것" t="어디에, 뭐라고 물어봐야 할까요?" />
          <div className="wb-ask" data-reveal>
            <ul>
              {[FAQ[0], FAQ[2], FAQ[4]].map((f) => <li key={f.q}><b>{f.q}</b><span>{f.a}</span></li>)}
            </ul>
            <img src="/brand/staff-walking-back.webp" alt={`${BRAND} 홍보 이미지 - 장비를 들고 차량으로 가는 직원`} width={960} height={960} loading="lazy" />
          </div>
          <a className="wb-tel" href={tel} data-reveal>
            <span>증상을 말씀하시면 방문 시간을 정합니다 · 24시간 운영</span>
            <b>지금 전화 주세요 <em>{CONTACT.phone}</em></b>
          </a>
        </div>
      </section>

      <section className="wb-s wb-sky">
        <div className="wrap">
          <div className="wb-card" data-reveal>
            <div>
              <p>화면으로 확인하고,<br />맞는 장비로 작업하고,<br />물을 흘려 다시 봅니다.</p>
              <b>{BRAND}</b>
              <small>관통기·석션·스케일링·고압세척 가운데 현장에 맞는 방법을 고릅니다. 금액은 현장을 확인한 뒤에 안내합니다.</small>
            </div>
            <img src="/brand/staff-van-thumbsup.webp" alt={`${BRAND} 홍보 이미지 - 차량 옆 내시경 장비와 직원`} width={960} height={960} loading="lazy" />
          </div>
          <ul className="wb-keep" data-reveal>{KEEP.map((x, i) => <li key={x.t}><i>{i + 1}</i><b>{x.t}</b><span>{x.d}</span></li>)}</ul>
          <p className="wb-btns">
            <a className="wb-b wb-b-blue" href={tel}><IconPhone /><span>전화 상담</span></a>
            <a className="wb-b wb-b-yel" href={KAKAO} target="_blank" rel="noopener noreferrer"><IconChat /><span>카카오톡 상담</span></a>
          </p>
        </div>
      </section>

      <section className="wb-s">
        <div className="wrap">
          <Hd s="하수구·변기·싱크대부터 누수·부속 교체까지" t={<>{BRAND} 작업 안내</>} />
          <ul className="wb-svc" data-reveal>
            {SVC_ORDER.map((k) => { const kp = svcLink(k); return (
              <li key={k}>
                {TILE_PHOTO[k] && <CaseImg id={TILE_PHOTO[k]} />}
                <b>{SVC[k].name}</b>
                <span>{SVC[k].one}</span>
                <Link className="wb-l1" href={`/service/${k}/`} prefetch={false}>작업 안내 보기</Link>
                {kp && <Link className="wb-l2" href={pagePath(kp)} prefetch={false}>{kp.kw}</Link>}
              </li>
            ); })}
          </ul>
        </div>
      </section>

      <section className="wb-s wb-sky">
        <div className="wrap">
          <Hd s="증상마다 원인이 다릅니다" t="이런 증상이라면 이렇게 작업합니다" />
          <ol className="wb-sym">
            {SYMPTOMS.map((x) => { const lk = svcLink(x.tag); return (
              <li key={x.t} data-reveal>
                <h3>{x.t}</h3>
                <p><i>원인</i>{x.why}</p>
                <p><i>작업</i>{x.how}</p>
                {lk && <Link href={pagePath(lk)} prefetch={false}>{lk.kw}<IconArrow /></Link>}
              </li>
            ); })}
          </ol>
        </div>
      </section>

      <section className="wb-dark">
        <div className="wb-dark-bg"><CaseImg id="w112" /></div>
        <div className="wrap" data-reveal>
          <p>한 번 뚫었는데 또 막혔다면</p>
          <h2>뚫는 것으로 끝내지 않고 <em>원인까지</em> 찾습니다</h2>
          <p>세대 배관부터 건물 밖 오수받이까지, 배관 구조에 맞는 장비로 작업합니다.</p>
        </div>
      </section>

      {shots.length > 0 && <section className="wb-s">
        <div className="wrap">
          <Hd s="내시경 화면과 빼낸 이물질, 작업 전후" t={<>{BRAND} 현장 기록</>} />
          <ul className="wb-log">
            {shots.map((c) => <li key={c.id} data-reveal><CaseImg id={c.id} /><div><b>{c.space}</b><p>{c.scene}</p><small>{c.where} · {c.tags.find((x) => x !== 'top')}</small></div></li>)}
          </ul>
          <p className="wb-btns">
            <Link className="wb-b wb-b-line" href="/cases/" prefetch={false}><span>작업 사진 {CASES.length}장 전체 보기</span><IconArrow /></Link>
            <a className="wb-b wb-b-line" href={BLOG} target="_blank" rel="noopener noreferrer"><span>네이버 블로그 작업 글</span><IconArrow /></a>
          </p>
        </div>
      </section>}

      <section className="wb-s wb-sky" id="costb">
        <div className="wrap">
          <Hd s="금액은 현장마다 달라 숫자를 적지 않았습니다" t="비용은 네 가지로 달라집니다" />
          <ul className="wb-cost" data-reveal>{COST.map((x, i) => <li key={x.t}><i>{i + 1}</i><b>{x.t}</b><span>{x.d}</span></li>)}</ul>
          <ol className="wb-flow" data-reveal>{FLOW.map((x, i) => <li key={x.t}><i>{String(i + 1).padStart(2, '0')}</i><b>{x.t}</b><span>{x.d}</span></li>)}</ol>
        </div>
      </section>

      <section className="wb-s">
        <div className="wrap">
          <Hd s={`읍·면·동 25곳${A ? ` · K-apt 아파트 단지 ${A.count}곳` : ''}`} t="원주 지역별 안내" />
          <p className="wb-area" data-reveal>{dongs.map((p) => <Link key={p.slug} href={pagePath(p)} prefetch={false}>{p.place.replace('원주 ', '')}</Link>)}</p>
          <p className="wb-btns"><Link className="wb-b wb-b-line" href="/area/" prefetch={false}><span>지역·단지 전체 보기</span><IconArrow /></Link></p>
        </div>
      </section>

      <section className="wb-s wb-sky" id="faqb">
        <div className="wrap">
          <Hd s="문의 때 실제로 나오는 질문" t="자주 묻는 질문" />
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

      <section className="wb-end">
        <div className="wrap" data-reveal>
          <img src="/brand/logo.png" alt={`${BRAND} 로고`} width={512} height={512} loading="lazy" />
          <h2>막힌 곳과 증상을 알려 주세요</h2>
          <p>{BUSINESS.name} · {CONTACT.hours}</p>
          <p className="wb-btns">
            <a className="wb-b wb-b-blue wb-b-big" href={tel}><IconPhone /><span>{CONTACT.phone}</span></a>
            <a className="wb-b wb-b-yel wb-b-big" href={KAKAO} target="_blank" rel="noopener noreferrer"><IconChat /><span>카카오톡 상담</span></a>
          </p>
        </div>
      </section>
    </main>
  );
}
