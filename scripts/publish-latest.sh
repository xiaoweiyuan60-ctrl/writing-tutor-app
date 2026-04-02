#!/usr/bin/env bash
# 构建并通过 git push 将「最新版」同步到 origin（触发 GitHub 连动的 Vercel/Render 部署）
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

echo "==> web-frontend build"
(cd web-frontend && npm run build)

echo "==> server build"
(cd server && npm run build)

MSG="${1:-chore: sync latest}"

git add -A
if git diff --staged --quiet; then
  echo "No changes to commit."
else
  git commit -m "$MSG"
fi

BRANCH="$(git branch --show-current)"
echo "==> push origin $BRANCH"
git push origin "$BRANCH"

echo "Done. Remote is updated; check Vercel/Render if auto-deploy is enabled."
