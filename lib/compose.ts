// 본문 조합기 — 키워드 페이지 하나의 모든 문장을 만든다 (composer-patterns §5-1~§5-4 레이 구조).
//   분류 줄 → h1(키워드+수식어) → 설명 한 문단 → "{키워드} 핵심 요약"(결론 + 정보 칸 4) → 번호 절 6개(한 문단 200~260자, 4개 h2 에 키워드)
//   → "{키워드} 자주 묻는 질문"(4개) → 관련 링크
// 사실: 업체는 source/FACTS.md(블로그 leesh3261), 지역·단지는 data/places.json(K-apt·행정안전부). 가격·비율·시간·보장 숫자는 쓰지 않는다.
// 2026-11-30 사용자 확인: 누수 작업 함(탐지 장비 종류는 확인 안 됨), 24시간 운영, 애프터서비스 안내는 적지 않는다.
// n = 지역·단지 표기('원주 단계동', '원주 ○○단지' — 키워드 앞부분 그대로), w = 페이지 단어('하수구막힘').
import { Page, Place, PLACES, seedOf, related } from './data';
import { BRAND, CONTACT, BUSINESS, kwTitle } from './site';
import { SVC, WORD_LINE, intentOf, Intent } from './svc';
import { j } from './ko';

export { SVC, SVC_ORDER } from './svc';

const pick = <T,>(arr: T[], seed: string, salt: string): T => arr[seedOf(`${seed}::${salt}`) % arr.length];
const shuffle = <T,>(arr: T[], s: string, salt: string) => arr.map((x, i) => [seedOf(`${s}::${salt}::${i}`), x] as [number, T]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
const nsp = (t: string) => t.replace(/\s/g, '').length;
const num = (n: number) => n.toLocaleString('ko-KR');

// 블로그에 올라온 원주 현장 글 수(제목 기준, 2026-11-30 — source/FACTS.md 3절)
const BLOG_POSTS: Record<string, number> = {
  '원주 무실동': 5, '원주 단계동': 3, '원주 태장동': 2, '원주 관설동': 2, '원주 단구동': 1, '원주 행구동': 1, '원주 중앙동': 1, '원주 우산동': 1,
  '원주 반곡관설동': 1, '원주 반곡동': 1, '원주 명륜동': 1, '원주 봉산동': 1, '원주 지정면': 3, '원주 신림면': 2, '원주 흥업면': 1, '원주 귀래면': 1,
  '원주 부론면': 1, '원주 판부면': 1, '원주 문막읍': 1, '원주 기업도시': 1,
};

// 한 문단: 첫 문장 + 후보를 해시 순서로 이어 붙여 공백 제외 200~260자. cap = rest 에서 먼저 가져올 최대 문장 수(나머지는 pad 에서).
const USED = { set: new Set<string>(), tail: [] as string[] }; // ray() 한 번 동안 쓴 문장 — 한 페이지에서 같은 문장을 두 절에 쓰지 않는다
const firstOf = (pool: string[], s: string, salt: string) => { const f = pool.filter((x) => !USED.set.has(x)); return pick(f.length ? f : pool, s, salt); };
function para(first: string, rest0: string[], pad0: string[], s: string, salt: string, cap = 9): string {
  const fresh = (a: string[]) => a.filter((x) => !USED.set.has(x) && x !== first);
  const rest = fresh(rest0), pad = fresh(pad0);
  const out = [first];
  let n = nsp(first);
  const add = (pool: string[], max: number) => {
    let k = 0;
    for (const x of pool) {
      if (n >= 205 || k >= max) break;
      if (n + nsp(x) > 258 || out.includes(x)) continue;
      out.push(x); n += nsp(x); k++;
    }
  };
  add(shuffle(rest, s, salt), cap);
  add(shuffle(pad, s, `${salt}p`), 9);
  add(shuffle(rest, s, `${salt}r`), 9);
  while (n < 200) { // 이름이 긴 단지: 260자 안에 들어가는 문장을 더 붙인다(긴 것부터)
    const x = [...rest, ...pad, ...USED.tail].filter((y) => !out.includes(y) && !USED.set.has(y) && n + nsp(y) <= 260).sort((a, b) => nsp(b) - nsp(a))[0];
    if (!x) break;
    out.push(x); n += nsp(x);
  }
  for (const x of out) USED.set.add(x);
  return out.join(' ');
}

// ---- 지역·단지 사실 문장 (K-apt·행정안전부 + 블로그 글 수) ----
const eraLine = (year: number, n: string, w: string, clog: boolean) =>
  !clog ? `${year}년 사용승인 단지라, ${n} ${w} 문의는 수전과 부속이 처음 그대로인지 한 번 바꾼 것인지부터 여쭙니다.`
  : year >= 2015 ? `${year}년에 사용승인을 받은 단지라, ${n} ${w} 문의는 배관에 공사 잔해나 이물질이 걸려 있지 않은지부터 봅니다.`
  : year >= 2000 ? `${year}년 사용승인 단지라 배관을 쓴 기간이 짧지 않아, ${n} ${w} 문의는 배관 벽에 쌓인 것이 있는지를 함께 확인합니다.`
  : `${year}년에 사용승인을 받아 배관을 쓴 기간이 긴 단지라, ${n} ${w} 문의는 내시경으로 안쪽 상태부터 확인합니다.`;

function placeLines(P: Place, w: string, clog: boolean): string[] {
  const n = P.key;
  const out: string[] = [];
  if (P.kind === '단지' && P.cx) {
    const c = P.cx; const D = PLACES[P.parent];
    out.push(`${j(n, '은')} ${c.year}년 사용승인을 받은 ${num(c.hh)}세대${c.blocks ? `, ${c.blocks}개 동` : ''} 단지입니다(K-apt 기준).`);
    out.push(eraLine(c.year, n, w, clog));
    if (c.floor) out.push(`가장 높은 동이 ${c.floor}층이고 아파트는 세로 공용 배관에 여러 세대가 이어져 있어, ${n} ${w} 문의는 몇 층인지부터 여쭙니다.`);
    if (c.under && clog) out.push(`K-apt에 지하 ${c.under}층으로 등록된 단지이며, 세대 안에서 풀리지 않으면 공용 배관 쪽을 봐야 해 ${n} ${w} 문의 때 안내합니다.`);
    if (c.water && c.water !== '기타') out.push(`급수 방식은 ${j(c.water, '으로')} 등록되어 있고, ${n} ${w} 작업에서 물을 잠가야 할 때는 세대 안 밸브 위치부터 확인합니다.`);
    if (c.hall) out.push(`복도 유형은 ${j(c.hall, '으로')} 등록되어 있어, ${n} ${w} 방문 때 장비를 옮길 동선을 통화로 미리 여쭙니다.`);
    out.push(`행정구역은 ${P.admin}이고${D?.apt ? `, 같은 ${D.name}에 아파트 단지가 ${D.apt.count}곳 있어 ${n} 주변 단지의 ${w} 문의도 함께 받습니다.` : ` ${n} ${w} 문의의 방문 시간은 통화로 정합니다.`}`);
    if (D?.hh) out.push(`${D.name} 주민등록 세대는 ${num(D.hh.total)}세대이고, ${n} 같은 아파트의 ${w} 문의는 동·호수와 증상을 먼저 여쭙니다.`);
    if (D && BLOG_POSTS[D.key]) out.push(`${BRAND} 블로그에는 ${D.name} 현장 글이 ${BLOG_POSTS[D.key]}편 올라와 있어, ${n} ${w} 문의 때 비슷한 작업 과정을 미리 보실 수 있습니다.`);
    return out;
  }
  const a = P.apt;
  if (a) {
    out.push(`${n}에는 K-apt 기준 아파트 단지 ${a.count}곳, ${num(a.hh)}세대가 있어 ${w} 문의도 건물마다 배관 사정이 다릅니다.`);
    if (a.oldest !== a.newest) out.push(`사용승인 연도가 ${a.oldest}년부터 ${a.newest}년까지 걸쳐 있어, ${n} ${w} 문의는 배관을 쓴 기간이 단지마다 다르다는 점을 먼저 봅니다.`);
    if (a.top.length >= 2) out.push(`${n}에서 세대 수가 큰 단지는 ${j(`${a.top[0].name}(${a.top[0].year}년·${num(a.top[0].hh)}세대)`, '과')} ${a.top[1].name}(${a.top[1].year}년·${num(a.top[1].hh)}세대)이고, ${w} 문의는 단지와 주택 모두 받습니다.`);
    if (a.before2005 > 0) out.push(`${n} 단지 가운데 ${a.before2005}곳은 2005년 이전에 지어져, ${w} 문의 때 ${clog ? '배관 안쪽에 쌓인 것부터 내시경으로 확인합니다' : '기존 부품이 언제 것인지부터 여쭙니다'}.`);
    if (a.since2015 > 0) out.push(`2015년 이후 지어진 ${n} 단지 ${a.since2015}곳은 ${w} 문의 때 ${clog ? '공사 잔해나 이물질이 걸린 경우부터 살핍니다' : '설치된 제품 사진을 먼저 받아 봅니다'}.`);
    if (a.maxFloor) out.push(`${n}에서 가장 높은 동은 ${a.maxFloor}층으로, 아파트 ${w} 문의는 몇 층인지와 같은 줄 세대 상황을 함께 여쭙니다.`);
  }
  const h = P.hh;
  if (h) {
    out.push(`${n} 주민등록 세대는 ${num(h.total)}세대이고 1인 세대가 ${h.one}%, 3·4인 세대가 ${h.family}%입니다(2026년 9월 행정안전부).`);
    if (h.one >= 40) out.push(`1인 세대가 ${h.one}%인 ${n}에서는 ${w} 문의 때 원룸·다가구인지 아파트인지 주택 유형부터 여쭙니다.`);
    else out.push(`${n}에서도 ${w} 문의는 막힌 곳이 한 곳인지 여러 곳인지, 주택인지 아파트인지부터 여쭙니다.`);
  }
  if (BLOG_POSTS[n]) out.push(`${BRAND} 블로그에는 ${P.name} 현장 글이 ${BLOG_POSTS[n]}편 올라와 있어, ${n} ${w} 문의 전에 작업 과정을 미리 보실 수 있습니다.`);
  if (P.kind === '시') out.push(`${BRAND} 블로그에 올린 원주 글은 84편이고, ${n} ${w} 문의는 동 지역과 읍·면 지역을 가리지 않고 받습니다.`);
  if (P.kind === '생활권') out.push(`${j(n, '은')} ${j(P.note, '을')} 가리키며, ${w} 문의의 방문 시간은 이 일대 어디든 통화로 정합니다.`);
  if (P.note === '읍·면') out.push(`${j(n, '은')} 원주시의 읍·면 지역이라 단독주택이 많고, ${w} 문의 때는 ${clog ? '집 밖 오수받이 위치를 함께 여쭙니다' : '주택 유형과 물이 새는 자리를 먼저 여쭙니다'}.`);
  if (!a && P.kind === '동') {
    const C = PLACES[P.parent];
    if (P.note === '행정동') out.push(`${j(n, '은')} 행정동 이름이며, ${w} 문의는 주소를 알려 주시면 방문 시간을 정합니다.`);
    if (C?.apt) out.push(`원주 전체로는 K-apt 기준 아파트 단지 ${C.apt.count}곳이 있고, ${n} ${w} 문의는 아파트와 주택을 가리지 않고 받습니다.`);
    if (C?.apt) out.push(`원주 단지의 사용승인 연도는 ${C.apt.oldest}년부터 ${C.apt.newest}년까지라, ${n} ${w} 문의도 건물이 언제 지어졌는지를 먼저 여쭙니다.`);
  }
  return out;
}

// ---- 진행 순서 (블로그에 적힌 작업 방식) — 묶음 성격(kind)에 따라 세 벌 ----
const processLines = (kind: string, n: string, w: string): string[] => kind === '교체' ? [
  `${w} 문의는 전화나 카카오톡 채널로 받고, 지금 쓰는 제품과 증상을 알려 주시면 ${n} 방문 시간을 정합니다.`,
  `${n} 현장에 도착하면 물이 새는 자리와 급수 밸브, 연결 호스 상태부터 보고 ${w} 범위를 정합니다.`,
  `급수를 잠근 뒤 기존 부품을 떼어 내고 새 부품을 다는 것이 ${n} ${w} 작업의 기본 순서입니다.`,
  `설치한 뒤에는 물을 틀어 나오는 상태와 연결부에 물이 맺히지 않는지를 ${n} ${w} 현장에서 확인합니다.`,
  `변기 물탱크 부속은 급수를 막고 탱크를 분리해 바꾼 뒤 수위와 물 멈춤을 보는 식으로 ${n} ${w} 현장을 마무리합니다.`,
  `교체하면서 하부 배수호스나 배수통 상태가 좋지 않으면 ${n} ${w} 현장에서 함께 말씀드립니다.`,
  `제품은 기존과 비슷한 형태로 맞추거나 원하시는 것으로 정하며, ${n} ${w} 문의 때 사진을 보내 주시면 고르기 쉽습니다.`,
] : kind === '누수' ? [
  `${w} 문의는 전화나 카카오톡 채널로 받고, 물이 새는 자리와 양상을 알려 주시면 ${n} 방문 시간을 정합니다.`,
  `${n} 현장에서는 수전과 연결 호스, 배수호스, 배수통처럼 눈에 보이는 연결부부터 차례로 보며 ${w} 문의의 원인을 확인합니다.`,
  `수전에서 새는 경우는 하부장의 냉·온수 밸브와 연결 호스를 본 뒤 교체 여부를 정하는 것이 ${n} ${w} 문의의 순서입니다.`,
  `배수가 막혀 물이 넘치면서 생긴 경우는 막힌 곳을 먼저 풀어야 해, ${n} ${w} 문의 때 물이 잘 내려가는지도 여쭙니다.`,
  `수리한 뒤에는 물을 충분히 흘려 같은 자리에 다시 물이 맺히는지를 ${n} ${w} 현장에서 확인합니다.`,
  `벽 속이나 바닥 속 배관처럼 눈으로 볼 수 없는 자리는 ${n} ${w} 현장에서 계량기와 젖은 범위를 보고 새는 구간을 좁힙니다.`,
  `아파트라면 관리사무소에 공용 배관 문제인지 함께 확인하시도록 ${n} ${w} 문의 때 안내합니다.`,
] : [
  `${w} 문의는 전화나 카카오톡 채널로 받고, 막힌 곳과 증상을 알려 주시면 ${n} 방문 시간을 정합니다.`,
  `${n} 현장에 도착하면 물이 얼마나 내려가는지부터 보고, ${w} 원인이 가까운 곳인지 배관 깊은 곳인지 가늠합니다.`,
  `눈으로 알기 어려우면 내시경을 넣어 배관 안을 확인한 뒤 ${n} ${w} 작업 방법을 정합니다.`,
  `휴지처럼 풀리는 것은 관통기로, 물에 녹지 않는 이물질은 석션으로 꺼내는 식으로 ${n} ${w} 현장마다 장비를 고릅니다.`,
  `배관 벽에 붙은 기름때는 회전 장비로 긁어내는 스케일링을 하고, ${n} ${w} 현장에 따라 고압세척을 더합니다.`,
  `작업이 끝나면 물을 충분히 흘려 배수 속도와 연결부를 확인하는 것까지가 ${n} ${w} 작업의 마무리입니다.`,
  `실내에서 풀리지 않으면 건물 밖 오수받이를 열어 메인 배관 쪽에서 작업하기도 해, ${n} ${w} 문의 때 오수받이 위치를 여쭙니다.`,
];
// 묶음 문장(지역만 들어감)에 섞는, 단어가 든 확인·연관 문장
const genCheck = (n: string, w: string): string[] => [
  `${w} 문의 때 ${n} 집 해당 자리 사진을 카카오톡 채널로 보내 주시면 상황을 먼저 볼 수 있습니다.`,
  `${n}에서 ${w} 상담을 하실 때 주택인지 아파트인지, 몇 층인지 알려 주시면 준비할 것이 정해집니다.`,
  `언제부터 그랬는지, 전에도 같은 일이 있었는지가 ${n} ${w} 문의에서 원인을 좁히는 데 도움이 됩니다.`,
  `먼저 직접 손을 대 보셨다면 무엇을 했는지 ${n} ${w} 문의 때 알려 주시면 작업에 참고합니다.`,
  `${w} 문의는 한 곳만으로도 받지만, ${n} 집 다른 배수구 상태도 말씀해 주시면 원인을 가늠하기 쉽습니다.`,
];
const genPair = (n: string, w: string, clog = true): string[] => [
  `${w} 작업으로 ${n}에 방문했을 때 다른 배수구의 물 내려가는 속도도 봐 달라고 하시면 함께 확인합니다.`,
  clog ? `같은 배관을 쓰는 곳이 함께 느려졌다면 ${n} ${w} 문의는 한 곳이 아니라 이어진 배관 쪽을 봅니다.`
    : `손볼 자리가 한 곳이 아니라면 ${n} ${w} 문의는 이어진 배관과 연결부를 차례로 봅니다.`,
  `${n} 집 수전이나 변기 부속이 오래되어 물이 샌다면 ${w} 문의 때 같이 말씀하시면 됩니다.`,
  clog ? `식당·상가처럼 기름을 많이 쓰는 곳은 ${n} ${w} 문의 때 주방 배수 구조를 먼저 여쭙니다.`
    : `가게나 사무실이라면 ${n} ${w} 문의 때 영업 시간과 물을 잠글 수 있는 때를 먼저 여쭙니다.`,
];

// ---- 여섯째 절: 단어 의도별 ----
const INTENT_H: Record<Intent, string[]> = {
  price: ['금액이 달라지는 이유', '금액을 가르는 것들', '문의할 때 물어볼 것'],
  pick: ['업체 비교할 때 물어볼 것', '고르는 기준 세 가지', '문의 전에 확인할 것'],
  work: ['작업 날 확인하는 것', '작업 순서와 마무리', '작업 뒤 살펴볼 곳'],
  base: [`${BRAND}가 작업하는 방식`, '확인하고 작업하는 순서', '블로그에 남기는 작업 기록'],
};
const intentLines = (g: Intent, kind: string, n: string, w: string): { first: string; rest: string[] } => {
  const leak = kind === '누수', swap = kind === '교체';
  return ({
    price: { first: leak ? `${j(`${n} ${w}`, '은')} 물이 새는 자리와 필요한 수리 범위에 따라 달라져, 새는 자리를 확인한 뒤에 안내합니다.`
        : swap ? `${j(`${n} ${w}`, '은')} 고르는 제품과 함께 바꿔야 하는 부속·호스가 있는지에 따라 달라집니다.`
        : `${j(`${n} ${w}`, '은')} 변기를 떼어 내야 하는지, 배관 길이, 막힌 정도, 스케일링·고압세척이 필요한지에 따라 달라집니다.`, rest: [
      `금액은 현장을 보기 전에는 정확히 말씀드리기 어려워, ${n} ${w} 문의는 증상을 듣고 확인한 뒤에 안내합니다.`,
      `같은 증상이라도 원인이 가까운 곳인지 메인 배관인지에 따라 작업이 달라져 ${n} ${w} 안내도 달라집니다.`,
      `${n} ${w} 문의 때 사진이나 영상을 카카오톡 채널로 보내 주시면 작업 범위를 가늠하는 데 도움이 됩니다.`,
      `이 사이트에는 금액을 적지 않았습니다. ${j(`${n} ${w}`, '은')} 현장마다 달라 숫자 하나로 말하기 어렵기 때문입니다.`,
      `${n} ${w} 문의에서는 어떤 작업이 필요한지부터 설명드리고, 그 범위를 기준으로 말씀드립니다.`] },
    pick: { first: `${n}에서 ${j(w, '을')} 찾을 때는 원인을 확인하고 작업하는지, 어떤 장비를 쓰는지, 작업 뒤 확인을 하는지를 물어보시면 됩니다.`, rest: [
      `${BRAND}는 내시경으로 배관 안을 확인하고 작업 방법을 정하며, ${n} ${w} 문의도 같은 순서로 봅니다.`,
      `블로그에 현장 글을 계속 올리고 있어 ${n} ${w} 찾는 분이 비슷한 증상의 작업 과정을 미리 볼 수 있습니다.`,
      `작업 전과 후에 내시경으로 배관 안을 다시 확인하는 것이 ${n} ${w} 문의에서도 기본입니다.`,
      `사업장이 원주시 ${BUSINESS.dong}에 있어 ${n} ${w} 문의는 같은 원주 안에서 방문합니다.`,
      `연락은 전화와 카카오톡 채널 두 가지이고, ${n} ${w} 문의 때 사진을 보내 주시면 상황을 먼저 봅니다.`] },
    work: { first: leak ? `${n} ${w} 현장에서는 새는 자리를 먼저 확인하고, 원인에 맞게 수리한 뒤 다시 새는지 봅니다.`
        : swap ? `${n} ${w} 현장에서는 급수 밸브를 잠그고 기존 부품 상태부터 확인합니다.`
        : `${n} ${w} 현장에서는 장비를 넣기 전에 물이 내려가는 상태와 막힌 위치부터 확인합니다.`, rest: leak || swap ? processLines(kind, n, w).slice(1) : [
      `내시경은 작업 전 위치 확인, 작업 중 진행 확인, 작업 뒤 재확인에 쓰며 ${n} ${w} 현장도 같습니다.`,
      `원인이 분명하고 간단한 경우까지 내시경을 꼭 넣는 것은 아니어서, ${n} ${w} 현장을 보고 판단합니다.`,
      `변기를 떼어 내는 작업은 석션으로 빠지지 않을 때만 하며, ${n} ${w} 현장에서 필요한지 먼저 말씀드립니다.`,
      `스케일링은 한 번에 끝내지 않고 확인과 작업을 되풀이하는 방식이라 ${n} ${w} 현장도 배관 상태에 맞춰 진행합니다.`,
      `끝나면 물을 흘려 배수 속도와 연결부를 확인하고, ${n} ${w} 작업에서 본 배관 상태를 말씀드립니다.`] },
    base: { first: `${BRAND}는 ${n} ${w} 현장도 원인을 확인한 뒤 맞는 방법을 고르는 순서로 작업합니다.`, rest: leak || swap ? [
      `블로그에 원주 현장 글을 계속 올리고 있어 ${n} ${w} 문의 전에 비슷한 증상의 작업 과정을 볼 수 있습니다.`,
      `사업장은 원주시 ${BUSINESS.dong}에 있고, ${n} ${w} 문의의 방문 시간은 통화로 정합니다.`,
      `금액은 현장을 확인한 뒤에 안내하며, ${n} ${w} 문의 때 사진을 보내 주시면 작업 범위를 먼저 가늠합니다.`,
      ...processLines(kind, n, w).slice(3)] : [
      `블로그에 원주 현장 글을 계속 올리고 있어 ${n} ${w} 문의 전에 비슷한 증상의 작업 과정을 볼 수 있습니다.`,
      `내시경 검사, 석션, 스케일링, 고압세척 가운데 현장에 필요한 것을 고른다고 블로그에 적은 대로 ${n} ${w} 문의도 봅니다.`,
      `사업장은 원주시 ${BUSINESS.dong}에 있고, ${n} ${w} 문의의 방문 시간은 통화로 정합니다.`,
      `배관 구조나 기울기 때문에 다시 막힐 수 있는 경우는 ${n} ${w} 현장에서 본 그대로 말씀드립니다.`,
      `금액은 현장을 확인한 뒤에 안내하며, ${n} ${w} 문의 때 사진을 보내 주시면 작업 범위를 먼저 가늠합니다.`] },
  } as Record<Intent, { first: string; rest: string[] }>)[g];
};

// ---- 공통 FAQ ----
const COMMON_FAQ: { q: (n: string, w: string) => string; a: (n: string, w: string) => string }[] = [
  { q: (n, w) => `${n} ${w} 문의는 어떻게 하나요?`, a: (n, w) => `전화나 카카오톡 채널로 하시면 됩니다. ${CONTACT.phone}로 증상을 알려 주시면 ${n} 방문 시간을 정하고 ${w} 상담을 이어 갑니다.` },
  { q: (n, w) => `${w} 문의하면 ${n}까지 오나요?`, a: (n, w) => `갑니다. ${BRAND} 사업장이 원주시 ${BUSINESS.dong}에 있고 원주 현장 글을 블로그에 계속 올리고 있습니다. ${n} ${w} 문의의 방문 시간은 통화로 정합니다.` },
  { q: (n, w) => `${n} ${w} 금액은 얼마인가요?`, a: (n, w) => `현장을 확인한 뒤에 안내합니다. 원인 위치와 필요한 작업에 따라 달라져 사이트에는 금액을 적지 않았고, ${n} ${w} 문의 때 증상을 들으면 작업 범위부터 말씀드립니다.` },
  { q: (n, w) => `${w} 문의 때 사진을 보내도 되나요?`, a: (n, w) => `됩니다. 카카오톡 채널로 ${n} 집 해당 자리 사진이나 영상을 보내 주시면 ${w} 상담 때 상황을 먼저 보고 준비합니다.` },
  { q: (n, w) => `${n} ${w} 작업이 끝나면 무엇을 확인하나요?`, a: (n, w) => `물을 충분히 흘려 봅니다. 물이 내려가는 속도와 연결부에 물이 새지 않는지를 ${n} 현장에서 확인하는 것까지 ${w} 작업에 들어 있습니다.` },
  { q: (n, w) => `${n} ${w} 문의는 밤에도 받나요?`, a: (n, w) => `받습니다. ${BRAND}는 24시간 운영하며 밤이나 주말에도 전화와 카카오톡 채널로 ${w} 문의를 받습니다. ${n} 방문 시간은 통화하면서 정합니다.` },
  { q: (n, w) => `${w} 문의하면서 다른 곳도 같이 봐 달라고 해도 되나요?`, a: (n, w) => `됩니다. ${w} 작업으로 방문했을 때 ${n} 집 다른 배수구나 수전 상태도 말씀하시면 함께 확인합니다.` },
];

const CAT: Record<string, string> = { 시: '지역', 생활권: '생활권', 동: '동네', 단지: '아파트 단지' };

export function ray(p: Page) {
  const P = PLACES[p.place];
  const svc = SVC[p.service];
  const s = p.slug;
  const n = P.key;
  const w = p.word;
  const g = intentOf(w);
  const kind = svc.kind;
  const pl = placeLines(P, w, kind !== '교체' && kind !== '누수');
  USED.set = new Set();
  USED.tail = [`${n} ${w} 문의는 ${CONTACT.phone}로 받습니다.`, `${w} 문의는 카카오톡 채널로도 받습니다.`, `${n} 방문 시간은 통화로 정합니다.`, `${w} 상담은 증상을 듣는 것부터 시작합니다.`,
    `사진은 카카오톡 채널로 보내시면 됩니다.`, `${w} 원인은 현장에서 확인합니다.`, `${w} 작업 방법은 원인에 따라 고릅니다.`, `작업 뒤에는 물을 흘려 확인합니다.`, `${w} 금액은 현장 확인 뒤에 안내합니다.`,
    `증상과 주택 유형을 먼저 알려 주세요.`, `층수를 알려 주시면 준비가 빨라집니다.`, `${w} 문의는 24시간 받습니다.`];

  // h1 수식어 — 그 페이지 사실(단지·동네)과 묶음·의도 문구 가운데 해시로 고른다. '키워드 수식어' 40자 안에서
  const subs: string[] = g === 'price' ? ['작업 범위에 따라 달라지는 이유', '현장 확인 뒤에 안내하는 기준', '금액을 가르는 것들']
    : g === 'pick' ? ['원인 확인·장비·마무리로 비교', '문의 전에 물어볼 세 가지', '내시경으로 확인하고 작업하는 곳']
    : [...svc.subs];
  if (P.kind === '단지' && P.cx) subs.push(`${P.cx.year}년 준공 ${num(P.cx.hh)}세대 단지 배관 확인`, `${P.cx.dong} 단지 방문 작업 안내`);
  else if (P.apt) subs.push(`아파트 ${P.apt.count}개 단지·주택 방문 작업`);
  const fits = subs.filter((x) => p.kw.length + 1 + x.length <= 40);
  // 40자 안에 드는 벌이 없으면(이름이 긴 단지) 가장 짧은 벌을 낱말 단위로 줄이고, 그래도 안 되면 수식어 없이(title 과 h1 을 같게)
  const trim = () => { const ws = [...subs].sort((x, y) => x.length - y.length)[0].split(' '); while (ws.length && p.kw.length + 1 + ws.join(' ').length > 40) ws.pop(); return ws.join(' '); };
  const h1sub = fits.length ? pick(fits, s, 'h1sub') : trim();
  const title = kwTitle(p.kw, h1sub);

  const lead = `${WORD_LINE[w](n)} ${pick([
    `${BRAND}는 ${j(n, '으로')} 방문해 원인을 확인한 뒤 작업 방법을 정합니다.`,
    `${n} 문의는 전화와 카카오톡 채널로 받고, 증상을 들은 뒤 방문 시간을 정합니다.`,
    `${BRAND}는 원주시 ${BUSINESS.dong}에 사업장을 두고 ${n} 현장을 방문합니다.`], s, 'lead')}`;

  const summary = [
    g === 'price' ? (kind === '누수' ? `${j(p.kw, '은')} 물이 새는 자리와 수리 범위에 따라 달라져 새는 자리를 확인한 뒤에 안내합니다.`
        : kind === '교체' ? `${j(p.kw, '은')} 고르는 제품과 함께 바꿀 부속에 따라 달라져 현장을 확인한 뒤에 안내합니다.`
        : `${j(p.kw, '은')} 변기 탈거 여부, 배관 길이, 막힌 정도, 스케일링·고압세척 필요 여부에 따라 달라져 현장을 확인한 뒤 안내합니다.`)
      : g === 'pick' ? `${j(p.kw, '은')} 원인을 확인하고 작업하는지, 어떤 장비를 쓰는지, 작업 뒤 배수 확인을 하는지로 비교합니다.`
      : `${j(p.kw, '은')} ${j(svc.one, '을')} 가리키며, 주로 ${svc.rooms}에서 문의가 옵니다.`,
    pl[0],
    pick([`${BRAND}는 전화나 카카오톡 채널로 증상을 듣고 ${j(n, '으로')} 방문해 원인을 확인한 뒤 작업합니다.`,
      `문의는 전화와 카카오톡 채널로 받으며, ${n} 현장을 확인한 뒤에 작업 방법과 금액을 안내합니다.`], s, 'sum'),
  ].join(' ');

  const facts: [string, string][] = [
    ['작업', svc.one],
    ['지역', P.admin],
    P.kind === '단지' && P.cx ? ['단지', `${P.cx.year}년 사용승인 · ${num(P.cx.hh)}세대${P.cx.floor ? ` · 최고 ${P.cx.floor}층` : ''}`]
      : P.apt ? ['아파트', `단지 ${P.apt.count}곳 · ${num(P.apt.hh)}세대 (K-apt)`]
      : ['세대', P.hh ? `주민등록 ${num(P.hh.total)}세대` : P.admin],
    ['문의', '전화·카카오톡 채널 → 증상 확인 → 방문 작업'],
  ];

  const what = svc.what.map((f) => f(n));
  const check = svc.check.map((f) => f(n));
  const pair = svc.pair.map((f) => f(n));
  const il = intentLines(g, kind, n, w);
  const proc = processLines(kind, n, w);
  const gc = genCheck(n, w), gp = genPair(n, w, kind !== '교체' && kind !== '누수');
  const p2 = para(pl[0], pl.slice(1), proc.slice(1, 4), s, 's2p');
  const p4 = para(firstOf(proc.slice(0, 2), s, 's4f'), proc, gc, s, 's4p');
  const S = [
    { sub: pick(['어떤 상황이고 왜 생기나', '증상과 원인부터', '무슨 문제인가'], s, 's1'), p: para(WORD_LINE[w](n), what, [...pl.slice(1, 3), ...gc.slice(3)], s, 's1p', 2) },
    { sub: pick(P.kind === '단지' ? ['단지 사실과 배관 사정', '준공 연도·세대 수로 보는 배관', '이 단지에서 먼저 볼 것'] : ['건물과 배관 사정', '단지·세대 사실', '이 동네에서 먼저 볼 것'], s, 's2'), p: p2 },
    { sub: pick(['문의 전에 확인할 것', '방문 전에 알려 주실 것', '놓치기 쉬운 확인 사항'], s, 's3'), p: para(firstOf(gc, s, 's3f'), check, [...gc, ...pl.slice(3), ...proc.slice(5)], s, 's3p', 2) },
    { sub: pick(['확인부터 마무리까지', '작업은 이렇게 진행합니다', '방문해서 하는 일 순서'], s, 's4'), p: p4 },
    { sub: pick(['같이 확인하는 곳', '함께 보면 좋은 곳', '이어진 배관과 다른 배수구'], s, 's5'), p: para(firstOf(gp, s, 's5f'), pair, [...gp, ...what], s, 's5p', 2) },
    { sub: pick(INTENT_H[g], s, 's6'), p: para(il.first, il.rest, [...proc.slice(4), ...gp, ...gc, ...check, ...pair], s, 's6p') },
  ];
  const KW_AT = new Set([0, 1, 2, 5]); // 절 6개 중 4개 h2 에 키워드 전체
  // 한 문단에 키워드 전체가 3번을 넘으면 넷째부터는 지역을 뺀 단어만
  const capN = (t: string, max: number) => { let k = 0; return t.split(p.kw).reduce((acc, part, i) => acc + (i === 0 ? '' : (++k > max ? w : p.kw)) + part, ''); };
  const cnt = (t: string) => t.split(p.kw).length - 1;
  // 키워드를 줄여 문단이 200자 아래로 내려가면(이름이 긴 단지) 짧은 문장을 덧붙인다
  const refill = (t: string, i: number) => { let k = 0; while (nsp(t) < 200 && k < 8) { const x = USED.tail[(i + k++) % USED.tail.length]; if (!x.includes(p.kw) && !t.includes(x) && nsp(t) + nsp(x) <= 260) t += ` ${x}`; } return t; };
  const mk = (max: number) => S.map((x, i) => ({ h: KW_AT.has(i) ? `${p.kw}${i % 2 ? ' — ' : ': '}${x.sub}` : x.sub, p: refill(capN(x.p, max), i * 2) }));

  const sf = shuffle(svc.faq, s, 'fq').slice(0, 2).map((f) => ({ q: f.q(n), a: f.a(n) }));
  const cf = shuffle(COMMON_FAQ, s, 'cq').slice(0, 2).map((f) => ({ q: f.q(n, w), a: f.a(n, w) }));
  const faq = [...sf, ...cf];
  // 키워드 전체 횟수(h1 1 + 핵심 요약·FAQ·관련 안내 h2 3 + 본문) 20회 이하: 넘으면 문단 안 반복을 3 → 2 → 1 → 0 으로 줄인다
  const fixed = 4 + cnt(lead) + cnt(summary) + faq.reduce((a, f) => a + cnt(f.q) + cnt(f.a), 0);
  let sections = mk(3);
  for (const max of [2, 1, 0]) {
    if (fixed + sections.reduce((a, x) => a + cnt(x.h) + cnt(x.p), 0) <= 19) break;
    sections = mk(max);
  }

  return { title, cat: `원주 · ${CAT[P.kind]} · ${svc.name}`, h1sub, lead, summary, facts, sections, faq, svc, description: desc80(p, P) };
}

// description 45~80자(§5-3): 키워드 → 이 페이지 관련 링크에 실제로 있는 다른 작업 2~3개 → 페이지 사실 하나 → 문의 전화.
function desc80(p: Page, P: Place): string {
  const rels: string[] = [];
  for (const x of related(p).samePlace) {
    if (intentOf(x.word) === 'price' || intentOf(x.word) === 'pick') continue; // 작업 이름만
    if ([p.word, ...rels].some((y) => y.includes(x.word) || x.word.includes(y))) continue;
    rels.push(x.word);
  }
  const fact = P.kind === '단지' && P.cx ? `${P.cx.year}년 준공 단지 방문 작업.` : P.apt ? `아파트 ${P.apt.count}개 단지·주택 방문.` : '원인 확인 뒤 작업.';
  const tail = `문의 ${CONTACT.phone}`;
  for (let k = Math.min(3, rels.length); k >= 0; k--) {
    const head = k ? `${p.kw} — ${rels.slice(0, k).join('·')}도 함께 확인.` : `${p.kw} — 원인 확인 뒤 작업.`;
    for (const f of [fact, '']) { const d = `${head} ${k || f !== '원인 확인 뒤 작업.' ? f : ''} ${tail}`.replace(/ {2,}/g, ' '); if (d.length <= 80 && d.length >= 50) return d; }
  }
  const long = `${p.kw} — 원인을 확인한 뒤 맞는 방법으로 작업합니다. ${tail}`;
  return long.length <= 80 ? long : `${p.kw} — 원인을 확인한 뒤 작업합니다. ${tail}`;
}
