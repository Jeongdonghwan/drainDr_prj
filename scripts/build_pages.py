"""지역·단지 × 설비 단어 → keywords/원주설비_키워드.xlsx + data/site-pages.json
  python -I scripts/build_places.py   # 먼저
  python -I scripts/build_pages.py
키워드 목록은 사용자가 확정(2026-11-30, 8,949개: 뚫는업체·냄새제거·변기부속 추가분 포함). 검색량은 재지 않았다.
우선순위: 1 원주 × 전체 단어 / 2 읍면동·생활권 × 핵심 단어 / 3 읍면동·생활권 × 나머지 / 4 단지 × 핵심 / 5 단지 × 나머지(세대 수 큰 단지부터)
오픈 묶음(wave): 우선순위 순으로 4등분(25→50→75→100%). 요약 시트 없이 키워드 시트 하나.
"""
import json, re, sys
from collections import Counter
from pathlib import Path
from openpyxl import Workbook, load_workbook
from openpyxl.styles import Font, PatternFill, Alignment

sys.stdout.reconfigure(encoding='utf-8')
ROOT = Path(__file__).resolve().parent.parent
SITE_URL = 'https://draindoctor.co.kr'  # lib/site.ts 와 같게
GROUPS = {  # lib/svc.ts SVC 키 = /service/<키>/
    '하수구': '하수구막힘 하수구뚫음 하수구역류 하수구업체 하수구뚫는곳 하수구막힘비용 하수구뚫는업체',
    '변기': '변기막힘 변기뚫음 변기역류 변기뚫는곳 변기막힘비용 변기막힘업체 변기뚫는업체',
    '싱크대': '싱크대막힘 싱크대뚫음 싱크대역류 싱크대배수구막힘 싱크대뚫는업체',
    '배수구': '배수구막힘 세면대막힘 욕실막힘 화장실막힘 베란다배수구막힘 욕조막힘 세탁기배수구막힘 배관막힘 오수관막힘 우수관막힘',
    '냄새': '하수구냄새 하수구냄새제거 싱크대냄새 싱크대냄새제거 화장실냄새제거',
    '세척': '하수구고압세척 하수구청소 하수구내시경 배관청소 고압세척',
    '교체': '변기교체 변기수리 변기부속교체 변기부속 변기누수 싱크대누수 싱크대배관교체 싱크대수전교체 수전교체 수도배관교체',
    '누수': '누수탐지 누수공사 누수업체 누수탐지비용 아랫집누수 화장실누수 욕실누수 베란다누수 배관누수 보일러누수 천장누수 수도누수 누수수리',
    '업체': '설비업체',
}
GROUPS = {k: v.split() for k, v in GROUPS.items()}
SERVICE = {w: g for g, ws in GROUPS.items() for w in ws}
WORDS = [w for ws in GROUPS.values() for w in ws]
CX = set('하수구막힘 하수구뚫음 하수구역류 하수구냄새 하수구고압세척 변기막힘 변기뚫음 변기역류 변기누수 변기교체 싱크대막힘 싱크대뚫음 싱크대역류 싱크대누수 싱크대냄새 누수탐지 누수공사 아랫집누수 화장실누수 욕실누수 베란다누수 배관누수 보일러누수 천장누수 배수구막힘 세면대막힘 화장실막힘 하수구뚫는업체 하수구냄새제거 변기부속교체'.split())
CORE = ['하수구막힘', '변기막힘', '싱크대막힘', '누수탐지', '하수구뚫음', '변기뚫음', '싱크대누수', '배수구막힘']
assert len(WORDS) == 63 and CX <= set(WORDS)

places = json.load(open(ROOT / 'data/places.json', encoding='utf-8'))['places']


def slugify(s): return re.sub(r'-+', '-', re.sub(r'[^0-9A-Za-z가-힣-]', '', s.replace(' ', '-'))).strip('-')


rows = []  # (prio, sort, key, word)
for key, p in places.items():
    if p['kind'] == '시': rows += [(1, i, key, w) for i, w in enumerate(WORDS)]
    elif p['kind'] in ('동', '생활권'): rows += [(2 if w in CORE else 3, i, key, w) for i, w in enumerate(WORDS)]
cx = sorted([(k, p) for k, p in places.items() if p['kind'] == '단지'], key=lambda x: -x[1]['cx']['hh'])
for n, (key, p) in enumerate(cx):
    rows += [(4, CORE.index(w) * 1000 + n, key, w) for w in WORDS if w in CX and w in CORE]
for wi, w in enumerate([w for w in WORDS if w in CX and w not in CORE]):
    rows += [(5, wi * 1000 + n, key, w) for n, (key, p) in enumerate(cx)]
rows.sort(key=lambda r: (r[0], r[1]))
N = len(rows)

kws = {f'{k} {w}' for _, _, k, w in rows}
xl = ROOT / 'keywords/원주설비_키워드.xlsx'
if xl.exists():  # 확정된 목록과 같은 집합인지 확인하고 덮어쓴다
    old = {(r[1] if isinstance(r[0], int) else r[0]) for r in load_workbook(xl).worksheets[0].iter_rows(min_row=2, values_only=True) if r[0]}
    assert old == kws, (len(old), len(kws), sorted(old - kws)[:5], sorted(kws - old)[:5])

pages, seen = [], set()
for i, (prio, _, key, w) in enumerate(rows, 1):
    p = places[key]; kw = f'{key} {w}'; slug = slugify(kw)
    assert slug not in seen, slug
    seen.add(slug)
    pages.append(dict(n=i, no=i, kw=kw, slug=slug, label=key, place=key, city='원주', word=w, service=SERVICE[w], mod='', unit=p['kind'], prio=prio, wave=(i - 1) * 4 // N + 1))
json.dump({'pages': pages}, open(ROOT / 'data/site-pages.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)

wb = Workbook(); ws = wb.active; ws.title = '키워드'
ws.append(['No', '키워드', '우선순위', '지역·단지', '단위', '단어', '분류', 'URL', '오픈 묶음', '검색량'])
for p in pages: ws.append([p['no'], p['kw'], p['prio'], p['label'], p['unit'], p['word'], p['service'], f"{SITE_URL}/{p['slug']}/", p['wave'], None])
for c in ws[1]:
    c.font = Font(bold=True, color='FFFFFF'); c.fill = PatternFill('solid', fgColor='0B2A5B'); c.alignment = Alignment(horizontal='center')
for col, wd in zip('ABCDEFGHIJ', [7, 40, 8, 30, 8, 18, 8, 66, 9, 8]): ws.column_dimensions[col].width = wd
ws.freeze_panes = 'A2'
wb.save(xl)
print('페이지', N, '묶음', dict(Counter(p['wave'] for p in pages)), '단위', dict(Counter(p['unit'] for p in pages)))
print('우선순위', dict(Counter(p['prio'] for p in pages)), '분류', dict(Counter(p['service'] for p in pages)))
print('가장 긴 키워드', max(pages, key=lambda p: len(p['kw']))['kw'], '| 묶음 1 단위', dict(Counter(p['unit'] for p in pages if p['wave'] == 1)))
