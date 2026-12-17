import type { Metadata } from 'next';
import Link from 'next/link';
import { HomeA, homeMetadata } from '../components/HomeA';
import { getPosts, postPath, postEncodedPath, postImage, type Post } from '../lib/blog';
import { itemListJsonLd } from '../lib/jsonld';
import { BRAND, CONTACT, KAKAO, shareMeta, tel } from '../lib/site';
import { CaseImg, IconArrow, IconChat, IconPhone, JsonLd, pickPhoto } from '../components/Common';
import HomeMoreLinks from '../components/HomeMoreLinks';

// 메인 본문은 components/HomeA.tsx (시안 B 는 HomeB.tsx, 비교 페이지 /sian/)
// WEBBLOG=1(서브도메인 블로그, scripts/deploy_blog.sh) 빌드: 메인 첫 화면 + 최신 블로그. webblog_out.py 가 data-webblog-home 이 있는 index.html 만 남긴다
const BLOG_TITLE = '원주·춘천·평창·홍천·횡성 하수구막힘·누수탐지·변기막힘 | 배관닥터';
const BLOG_DESC = '원주·춘천·평창·홍천·횡성 하수구막힘·누수탐지·변기막힘·싱크대막힘·변기뚫는업체·하수구냄새·배관내시경·고압세척. 24시간 출장, 배관닥터';
export const metadata: Metadata = process.env.WEBBLOG ? {
  title: BLOG_TITLE,
  description: BLOG_DESC,
  alternates: { canonical: '/', types: { 'application/rss+xml': '/rss.xml' } },
  ...shareMeta('blog-home', BLOG_TITLE, { title: BLOG_TITLE, description: BLOG_DESC, url: '/' }),
} : homeMetadata;

const thumb = (p: Post) => postImage(p) || `/img/${pickPhoto(p.slug)}.webp`;

function BlogHome() {
  const posts = getPosts();
  return (
    <main data-webblog-home>
      <JsonLd data={itemListJsonLd(posts.slice(0, 30).map((p) => ({ name: p.title, path: postEncodedPath(p), image: thumb(p) })))} />
      <section className="hx">
        <div className="wrap hx-grid">
          <div className="hx-tx">
            <p className="hx-kw"><span>하수구막힘</span><span>누수탐지</span><span>변기막힘</span></p>
            <h1 className="hx-h"><span>{BRAND} 블로그,</span>{' '}<span className="hero-sub">막힘·누수 현장 글</span></h1>
            <p className="hx-btns">
              <a className="bt bt-fill hx-call" href={tel}><IconPhone /><span>{CONTACT.phone}</span></a>
              <a className="bt bt-line" href={KAKAO} target="_blank" rel="noopener noreferrer"><IconChat /><span>카카오톡 상담</span></a>
            </p>
          </div>
          <figure className="hx-vis">
            <img src="/brand/staff-sink-camera.webp" alt={`${BRAND} 홍보 이미지 - 싱크대 배관에 내시경을 넣는 직원`} width={960} height={960} />
            <span className="hx-in"><CaseImg id="w001" lazy={false} /><b>내시경 화면</b></span>
            <span className="hx-badge"><b>24시간</b><small>운영</small></span>
            <figcaption>홍보용으로 만든 이미지입니다</figcaption>
          </figure>
        </div>
      </section>
      <div className="wrap content">
        <section className="sec">
          <h2 className="area-h">최신 블로그</h2>
          <p className="prose-p">원주·춘천·평창·홍천·횡성의 하수구·변기·싱크대 막힘과 누수를 다룬 글 {posts.length}편, 새 글이 앞에 옵니다.</p>
          <div className="shots">
            {posts.slice(0, 20).map((p) => (
              <figure key={p.slug} data-reveal>
                <Link prefetch={false} href={postPath(p)}><div className="ph"><img src={thumb(p)} alt={p.keyword || p.title} loading="lazy" /></div></Link>
                <figcaption><b><Link prefetch={false} href={postPath(p)}>{p.title}</Link></b>{p.publishedAt.replace(/-/g, '.')} · {p.description}</figcaption>
              </figure>
            ))}
          </div>
          <p className="case-note"><Link prefetch={false} href="/blog/" className="more">전체 글 보기 <IconArrow /></Link></p>
        </section>
      </div>
      <HomeMoreLinks />

    </main>
  );
}

export default function Home() {
  if (process.env.WEBBLOG) return <BlogHome />;
  return <HomeA />;
}
