"""원주 지역·단지 사실 → data/places.json
  python -I scripts/build_places.py
출처(공공데이터만):
  K-apt 공동주택관리정보시스템 '단지 기본정보' 2026.10.26 (data/raw/kapt_basic_20261026.xlsx)
    — 단지명·읍면·동리·사용승인일·세대수·동수·복도유형·최고층수·지하층수·난방방식·급수방식만 쓴다.
  행정안전부 '행정동별 세대원수별 주민등록 세대수' 2026.09.30 (data/raw/mois_households_20260930.csv)
지역 표기는 모두 '원주 ○○' (중앙동·일산동처럼 다른 도시에도 있는 이름이 많다). 단지도 '원주 <단지명>'.
행정동(명륜1동·태장1동·반곡관설동 등)은 세대 수만, 법정동(명륜동·태장동·반곡동·관설동·원동)은 단지를 붙인다.
"""
import csv, json, re, sys, warnings
from collections import Counter
from pathlib import Path
import openpyxl

warnings.filterwarnings('ignore'); sys.stdout.reconfigure(encoding='utf-8')
ROOT = Path(__file__).resolve().parent.parent
LIFE = {  # 생활권: (법정 동·리, 행정 표기, 설명 — 행정구역 사실만)
    '원주 혁신도시': (['반곡동'], '반곡동', '반곡동 일대(강원원주혁신도시)'),
    '원주 기업도시': (['가곡리'], '지정면', '지정면 가곡리 일대(원주기업도시)'),
}


def num(v):
    try: return int(float(v))
    except (TypeError, ValueError): return 0


def clean(name):
    n = re.sub(r'\s+', ' ', name).strip()
    n = re.sub(r'\s*입주자대표회의$', '', n)
    n = re.sub(r'\s*\([^)]*\)\s*', ' ', n).strip().replace(',', '·')
    return re.sub(r'\s*아파트$', '', n)


def won(n): return '원주 ' + re.sub(r'^원주\s*', '', n)


ws = openpyxl.load_workbook(ROOT / 'data/raw/kapt_basic_20261026.xlsx', read_only=True)['sheet1']; ws.reset_dimensions()
it = ws.iter_rows(values_only=True); next(it); head = next(it)
apts = []
for r in (dict(zip(head, x)) for x in it):
    if r['시군구'] != '원주시' or not r['단지명']: continue
    apts.append(dict(name=clean(r['단지명']), eup=r['읍면'] or '', dong=r['동리'], area=r['읍면'] or r['동리'], year=num(str(r['사용승인일'] or '')[:4]), hh=num(r['세대수']),
                     blocks=num(r['동수']), floor=num(r['최고층수(건축물대장상)']) or num(r['최고층수']), under=num(r['지하층수']),
                     hall=r['복도유형'] or '', heat=r['난방방식'] or '', water=r['급수방식'] or ''))
mois = [r for r in csv.DictReader(open(ROOT / 'data/raw/mois_households_20260930.csv', encoding='cp949'))
        if r['시도명'].startswith('강원') and r['시군구명'] == '원주시' and r['읍면동명']]


def households(names):
    got = [r for r in mois if r['읍면동명'] in names]
    if not got: return None
    t = sum(int(r['전체세대수']) for r in got)
    return dict(total=t, one=round(sum(int(r['1인세대']) for r in got) * 100 / t), family=round(sum(int(r['3인세대']) + int(r['4인세대']) for r in got) * 100 / t),
                units=[r['읍면동명'] for r in got])


def summary(a):
    if not a: return None
    a = sorted(a, key=lambda x: -x['hh'])
    return dict(count=len(a), hh=sum(x['hh'] for x in a), oldest=min(x['year'] for x in a), newest=max(x['year'] for x in a),
                since2015=sum(x['year'] >= 2015 for x in a), before2005=sum(x['year'] < 2005 for x in a), maxFloor=max(x['floor'] for x in a),
                top=[dict(name=x['name'], year=x['year'], hh=x['hh'], floor=x['floor'], dong=x['dong']) for x in a[:8]])


places = {}
def add(key, **kw):
    assert key not in places, key
    places[key] = dict(key=key, **kw)

admin_names = [r['읍면동명'] for r in mois]
add('원주', name='원주', city='원주', kind='시', gu='', parent='', admin='강원특별자치도 원주시', note='1개 읍·8개 면·16개 행정동',
    apt=summary(apts), hh=households(set(admin_names)))
for d in admin_names:  # 행정 읍·면·동 — 이름이 그대로 같은 법정동·읍면만 단지를 붙인다
    mine = [a for a in apts if a['area'] == d]
    add(f'원주 {d}', name=d, city='원주', kind='동', gu='', parent='원주', admin=f'강원특별자치도 원주시 {d}',
        note='읍·면' if d[-1] in '읍면' else ('행정동' if not mine else ''), apt=summary(mine), hh=households({d}))
legal = sorted({a['dong'] for a in apts if a['dong'].endswith('동')} - set(admin_names))
for d in legal:  # 법정동(행정동 이름과 다른 곳)
    units = {n for n in admin_names if re.fullmatch(re.escape(d[:-1]) + r'\d+동', n)}
    add(f'원주 {d}', name=d, city='원주', kind='동', gu='', parent='원주', admin=f'강원특별자치도 원주시 {d}', note='법정동',
        apt=summary([a for a in apts if a['dong'] == d]), hh=households(units) if units else None)
for key, (areas, adm, note) in LIFE.items():
    add(key, name=key[3:], city='원주', kind='생활권', gu='', parent='원주', admin=f'강원특별자치도 원주시 {adm}', note=note,
        apt=summary([a for a in apts if a['dong'] in areas]), hh=None)

cnt = Counter(a['name'] for a in apts)
for a in sorted(apts, key=lambda x: (-x['hh'], x['name'])):
    key = won(a['name'] if cnt[a['name']] == 1 else f"{a['dong']} {a['name']}")
    if key in places: continue
    pk = f"원주 {a['area']}"
    add(key, name=key[3:], city='원주', kind='단지', gu='', parent=pk, admin=places[pk]['admin'], note='', apt=None, hh=None,
        cx=dict(year=a['year'], hh=a['hh'], blocks=a['blocks'], floor=a['floor'], under=a['under'], hall=a['hall'], heat=a['heat'], water=a['water'], dong=a['dong'], eup=a['eup']))

json.dump({'_source': 'K-apt 단지 기본정보 2026.10.26 · 행정안전부 주민등록 세대 2026.09.30', 'cityOrder': ['원주'], 'places': places},
          open(ROOT / 'data/places.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
k = Counter(p['kind'] for p in places.values())
cxs = [p['cx'] for p in places.values() if p['kind'] == '단지']
print(dict(k), '세대 수 있는 동', sum(1 for p in places.values() if p['kind'] == '동' and p['hh']), '단지 있는 동', sum(1 for p in places.values() if p['kind'] == '동' and p['apt']))
print('급수', Counter(c['water'] for c in cxs), '난방', Counter(c['heat'] for c in cxs))
print('복도', Counter(c['hall'] for c in cxs), '지하층', Counter(c['under'] for c in cxs), '연도 0', sum(1 for c in cxs if not c['year']))
print('단지 없는 동', [p['key'] for p in places.values() if p['kind'] == '동' and not p['apt']])
