"""배관닥터 네이버 블로그(leesh3261) 글 본문·이미지 주소 수집 → source/blog/<logNo>.json
   python -I scripts/fetch_blog.py            # 전체 글
   python -I scripts/fetch_blog.py 원주       # 제목이 '원주'로 시작하는 글
   python -I scripts/fetch_blog.py 2244959635 2239134431   # logNo 지정(여러 개)
Playwright 기본 UA, 요청 사이 2.5초. 429·차단 페이지가 나오면 그 자리에서 멈춘다(우회하지 않음).
"""
import json, sys, time, re, html
from pathlib import Path
from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding='utf-8')
ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'source' / 'blog'
posts = json.loads((SRC / 'posts_list.json').read_text(encoding='utf-8'))
args = sys.argv[1:]   # 숫자 = logNo, 그 밖 = 제목 앞머리
if args:
    posts = [p for p in posts if p['logNo'] in args or any(not a.isdigit() and p['titleWithInspectMessage'].startswith(a) for a in args)]
todo = [p for p in posts if not (SRC / f"{p['logNo']}.json").exists()]


def ymd(s):
    """'2026. 11. 28.' → '2026-11-28'. 다른 형식('3시간 전' 등)은 그대로 둔다."""
    m = re.match(r'(\d{4})\.\s*(\d{1,2})\.\s*(\d{1,2})', s)
    return f'{m[1]}-{int(m[2]):02d}-{int(m[3]):02d}' if m else s


assert ymd('2026. 11. 28.') == '2026-11-28' and ymd('2025. 7. 5.') == '2025-07-05' and ymd('3시간 전') == '3시간 전'
print('대상', len(todo))
with sync_playwright() as pw:
    br = pw.chromium.launch()
    pg = br.new_page()
    for p in todo:
        url = f"https://m.blog.naver.com/leesh3261/{p['logNo']}"
        r = pg.goto(url, wait_until='domcontentloaded', timeout=30000)
        if r is None or r.status == 429 or r.status >= 400:
            print('중단: 응답', r and r.status, url); break
        try:
            pg.wait_for_selector('.se-main-container, #viewTypeSelector, .post_ct', timeout=15000)
        except Exception:
            print('중단: 본문 없음(차단 가능)', url); break
        data = pg.evaluate("""() => {
          const root = document.querySelector('.se-main-container') || document.querySelector('#viewTypeSelector') || document.body;
          const text = Array.from(root.querySelectorAll('.se-text-paragraph, p')).map(e => e.innerText.trim()).filter(Boolean);
          const imgs = Array.from(root.querySelectorAll('img')).map(i => i.getAttribute('data-lazy-src') || i.getAttribute('src') || '')
            .filter(s => s.includes('pstatic.net') && !s.includes('sticker') && !s.includes('static/'));
          const caps = Array.from(root.querySelectorAll('.se-caption')).map(e => e.innerText.trim());
          const place = Array.from(root.querySelectorAll('.se-map-title, .se-place-title, .se-map-address')).map(e => e.innerText.trim());
          return { text, imgs, caps, place };
        }""")
        data.update(logNo=p['logNo'], title=html.unescape(p['titleWithInspectMessage']), date=ymd(p['addDate']), url=url)
        (SRC / f"{p['logNo']}.json").write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')
        print(p['logNo'], len(data['text']), '문단', len(data['imgs']), '사진', data['title'][:30])
        time.sleep(2.5)
    br.close()
