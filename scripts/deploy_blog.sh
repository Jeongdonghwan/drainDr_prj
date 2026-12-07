#!/usr/bin/env bash
# 사용법: bash scripts/deploy_blog.sh https://draindoctor.co.kr https://blog.draindoctor.co.kr   (NO_PUSH=1 이면 빌드·점검만)
# 서브도메인 블로그(blog.draindoctor.co.kr) 빌드 → deploy-blog 브랜치. 글은 content/webblog/*.md (date 가 오늘(KST, BUILD_DATE 우선) 이하인 것만 나간다).
# 서버 갱신: cd /var/www/drainDr_prj_blog && git fetch -q --depth 1 origin deploy-blog && git reset -q --hard origin/deploy-blog
# 본 사이트 빌드(scripts/deploy.sh)와 따로 돈다. 키워드 페이지·허브·Q&A 는 1쪽만 만들고 webblog_out.py 가 지운다.
set -euo pipefail
MAIN=${1:?본 도메인 주소}; BLOG=${2:?블로그 주소}
cd "$(dirname "$0")/.."
PY=$(command -v python3 || command -v python)
WEBBLOG=1 $PY -I scripts/make_og.py > /dev/null   # public/og/blog-home·blog-<글>.jpg (1200x630)
rm -rf ./out
WEBBLOG=1 SITE_URL=$BLOG npx next build            # OPEN_WAVE 는 본 사이트와 같은 날짜 계산 — 본문 링크가 열린 페이지로만 간다
git ls-files -z --others --exclude-standard -- public/og | xargs -0 rm -f   # 블로그용 og 는 out/ 에만 남기고 저장소에는 두지 않는다
rm -rf out/blog/_none out/qna/_none
$PY -I scripts/webblog_out.py out "$MAIN" "$BLOG"
$PY -I scripts/rss_posts.py out
grep -q "$BLOG/blog/" out/sitemap.xml || { echo "sitemap에 블로그 주소가 없음"; exit 1; }
[ "${NO_PUSH:-}" = 1 ] && { echo "NO_PUSH=1 — 올리지 않음"; exit 0; }
REMOTE=$(git remote get-url origin)
cd out
git init -q -b deploy-blog && git add -A
git -c user.name="$(git -C .. config user.name)" -c user.email="$(git -C .. config user.email)" commit -q -m "deploy-blog: $(date +%F)"
git push -q -f "$REMOTE" deploy-blog
rm -rf ./.git
echo "deploy-blog 브랜치 갱신 완료: 글 $(ls blog | wc -l)편"
