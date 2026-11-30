# 배관닥터 원주 SEO 사이트 — 이어서 작업하는 Claude에게

먼저 `SITE.md`를 읽는다. 키워드, 사실 근거, 디자인, 검수 기록, 확인 필요 항목이 거기 있다.

## 현재 상태 (2026-11-30)
- 원주 하수구·변기·싱크대·배수구·냄새·세척·교체·누수 키워드 8,949쪽(`keywords/원주설비_키워드.xlsx`, 사용자 확정). 4묶음으로 나눠 연다.
- 도메인 draindoctor.co.kr (2026-11-30 DNS 아직 없음 — 서버 172.237.20.244 로 A 레코드 연결 필요). 전화 010-2812-2091, 카카오톡 채널, 블로그 leesh3261.
- (2026-11-30) 저장소 https://github.com/Jeongdonghwan/drainDr_prj.git 연결. main 에 푸시하면 GitHub Actions 가 빌드해 deploy 브랜치로 올린다(`scripts/deploy.sh`). 서버 폴더 `/var/www/draindoctor`, 도메인 전 미리보기는 8097 포트(noindex). 서버 명령은 SITE.md "배포".

## 지킬 것
- 대답은 한국어.
- 사실은 `source/FACTS.md`(블로그에서 확인한 것)와 공공데이터(K-apt, 행정안전부)만. 가격·%·시간·경력·보증 숫자 금지.
- 2026-11-30 사용자 확인: ① 누수 작업을 한다 ② 24시간 운영한다(사이트에 표기함, 도착 시간 수치는 쓰지 않는다) ③ A/S 는 사이트에 적지 않는다('A/S'·'보증' 0건 유지).
- 누수 묶음: "새는 자리를 확인하고 원인에 맞게 수리, 수리 뒤 물을 흘려 다시 확인" 흐름으로 쓴다. 탐지 장비 종류·방식(청음·가스·열화상 등)은 확인 안 됨 — 장비 이름을 적지 않는다. 블로그에 작업 글이 없으므로 누수 작업 사례·건수, 보일러 본체 수리도 쓰지 않는다(보일러누수는 주변 배관·연결부 확인 수준).
- 현장 사진(`public/img`)은 평택 현장이라 지역을 적지 않는다. 직원·차량 이미지(`public/brand`)는 만든 이미지이고 사이트에 그렇게 적어 둔다. 폴더의 '고객리뷰 원고' txt 는 업체가 쓴 초안이라 후기로 싣지 않는다.
- 사업장 주소는 푸터에만 적는다('원주시 봉화서부로 26 (단계동)'까지, 동·호수·생년월일 없음). 본문·메인·소개에 '단계동에서 방문한다', '사업장이 어디' 같은 문장을 쓰지 않는다(2026-11-30 사용자 지시).
- 메인 홈 디자인은 참고 사이트(오늘의홈스토리.com) 구성을 따른다. 디자인을 손볼 때는 참고 사이트를 전체 길이로 캡처해 구역별로 확대해 보고 한다.
- 형식 규칙은 스킬 `programmatic-seo`(composer-patterns §5-1~§5-4)·`site-launch` 그대로. 본문·title 을 바꾼 날은 `lib/site.ts` 의 `UPDATED` 를 올린다.
- 다른 업체 프로젝트(bomnal_prj 등)와 문장·사진을 섞지 않는다. 공공데이터 원본만 `data/raw` 에 복사해 같이 쓴다.

## 명령
- 데이터: `python -I scripts/build_places.py && python -I scripts/build_pages.py`
- 조합기 점검: `OPEN_WAVE=4 npx tsx scripts/x_check.ts` / 표본 읽기: `OPEN_WAVE=4 npx tsx scripts/sample.ts "원주 단계동 하수구막힘"`
- 표본 빌드: `OPEN_WAVE=1 BUILD_DATE=2026-12-03 python -I scripts/make_og.py && OPEN_WAVE=1 BUILD_DATE=2026-12-03 npx next build && python -I scripts/postbuild.py out`
- 전체 점검: `python -I ~/.claude/skills/site-launch/scripts/check_all.py C:/side_Prj/wonju_prj`
