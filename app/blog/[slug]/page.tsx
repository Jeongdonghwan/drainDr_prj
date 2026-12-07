import type { Metadata } from 'next';
import Link from 'next/link';
import { isLive } from '../../../lib/links';
import { notFound } from 'next/navigation';
import { getPosts, getPost, postPath, postEncodedPath, ogKey, MAIN_URL } from '../../../lib/blog';
import { breadcrumbJsonLd } from '../../../lib/jsonld';
import { Actions, IconArrow, JsonLd, PhotoTop, pickPhoto } from '../../../components/Common';
import { BRAND, SITE_URL, shareMeta } from '../../../lib/site';

export const dynamicParams = false;

// 글이 0편이면 정적 export 가 빈 목록을 거부하므로 자리표시 1개 → notFound (sitemap·목록에는 안 나감)
export function generateStaticParams() {
  const posts = getPosts();
  return posts.length ? posts.map((p) => ({ slug: p.slug })) : [{ slug: '_none' }];
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const p = getPost(params.slug);
  if (!p) return {};
  const url = postEncodedPath(p);
  const share = shareMeta(ogKey(p), `${p.title} - ${BRAND}`, { title: p.title, description: p.description, url });
  return {
    title: process.env.WEBBLOG && `${p.title} | ${BRAND}`.length > 40 ? p.title : `${p.title} | ${BRAND}`, // 블로그 서브도메인: 40자를 넘으면 상호를 붙이지 않는다
    description: p.description,
    alternates: { canonical: url },
    ...share,
    openGraph: { ...share.openGraph, type: 'article', publishedTime: p.publishedAt },
  };
}

const fmt = (d: string) => d.replace(/-/g, '.');

// 본문 인라인: [글자](/경로) 만 링크로. 내부 경로만 Link, 나머지는 글자만
const Inline = ({ text }: { text: string }) => (
  <>{text.split(/(\[[^\]]+\]\([^)]+\))/g).map((t, i) => {
    const m = t.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (!m) return t;
    return m[2].startsWith('/') && isLive(m[2]) ? <Link key={i} href={m[2]} prefetch={false}>{m[1]}</Link> : m[1];
  })}</>
);

// 블로그 서브도메인 글은 BlogPosting, 글쓴이는 본 사이트 업체(본 빌드는 그대로 Article + 같은 도메인 @id)
const WB = !!process.env.WEBBLOG;
const org = WB ? { '@type': 'Organization', name: BRAND, url: `${MAIN_URL}/` } : { '@id': `${SITE_URL}/#business` };

export default function BlogPost({ params }: { params: { slug: string } }) {
  const p = getPost(params.slug);
  if (!p) notFound();
  const path = postEncodedPath(p);
  const others = getPosts().filter((x) => x.slug !== p.slug).slice(0, 5);

  return (
    <main>
      <JsonLd data={[
        breadcrumbJsonLd([{ name: '홈', path: '/' }, { name: '블로그', path: '/blog/' }, { name: p.title, path }]),
        {
          '@context': 'https://schema.org', '@type': WB ? 'BlogPosting' : 'Article',
          headline: p.title, description: p.description, inLanguage: 'ko',
          datePublished: p.publishedAt, dateModified: p.updated,
          image: `${SITE_URL}/og/${encodeURIComponent(ogKey(p))}.jpg`,
          mainEntityOfPage: `${SITE_URL}${path}`,
          author: org,
          publisher: org,
          keywords: p.keyword,
        },
      ]} />
      <PhotoTop photo={pickPhoto(p.slug)} className="page-hero">
        <nav className="crumbs" aria-label="경로"><Link prefetch={false} href="/">홈</Link><span>/</span><Link prefetch={false} href="/blog/">블로그</Link></nav>
        <h1 className="page-title">{p.title}</h1>
        <p className="page-lead">{WB ? <time dateTime={p.publishedAt}>{fmt(p.publishedAt)}</time> : fmt(p.publishedAt)}{p.updated !== p.publishedAt && <> · 수정 {fmt(p.updated)}</>} · {BRAND}</p>
      </PhotoTop>
      <div className="wrap content">
        <article className="prose post">
          {p.sections.map((s, i) => (
            <section key={s.h} data-reveal>
              <h2>{s.h}</h2>
              {s.blocks.map((b, j) => {
                if (typeof b === 'string') return <p key={j} className={i === 0 && j === 0 ? 'first' : ''}><Inline text={b} /></p>;
                if ('img' in b) return <figure key={j} style={{ margin: '8px 0 26px' }}><div className="ph"><img src={b.img} alt={b.alt} loading="lazy" /></div>{b.cap && <figcaption style={{ marginTop: 8, fontSize: '.88rem', color: 'var(--muted)' }}>{b.cap}</figcaption>}</figure>;
                if ('table' in b) return <table key={j} className="cx-table" style={{ margin: '8px 0 26px' }}><thead><tr>{b.table[0].map((c, k) => <th key={k}><Inline text={c} /></th>)}</tr></thead><tbody>{b.table.slice(1).map((r, k) => <tr key={k}>{r.map((c, n) => <td key={n}><Inline text={c} /></td>)}</tr>)}</tbody></table>;
                const Tag = b.ol ? 'ol' : 'ul';
                return <Tag key={j}>{b.items.map((t, k) => <li key={k}><Inline text={t} /></li>)}</Tag>;
              })}
            </section>
          ))}
        </article>
        <section className="sec">
          <h2 className="area-h">작업 문의</h2>
          <p className="prose-p">전화나 카카오톡 채널로 막힌 곳과 증상을 알려 주세요. 현장을 확인한 뒤 작업 방법과 금액을 안내합니다.</p>
          <Actions />
          {WB && <p className="prose-p"><a href={`${MAIN_URL}/`}>{BRAND} 홈페이지에서 원주·춘천·평창·홍천·횡성 작업 안내 보기</a></p>}
        </section>
        {others.length > 0 && (
          <section className="sec">
            <h2 className="area-h">다른 글</h2>
            <ul className="linklist">{others.map((x) => <li key={x.slug}><Link prefetch={false} href={postPath(x)}>{x.title}<IconArrow /></Link></li>)}</ul>
          </section>
        )}
        <p><Link prefetch={false} href="/blog/" className="more">블로그 전체 글 <IconArrow /></Link></p>
      </div>
    </main>
  );
}
