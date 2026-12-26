#!/usr/bin/env bash
#
# Releases a new version of the game in two steps.
#
#   scripts/release.sh bump [X.Y.Z]
#       On the current branch (usually the pull request's): writes the version
#       in package.json, package-lock.json, server/pyproject.toml and
#       server/uv.lock and commits "chore(release): vX.Y.Z". Without a version
#       it takes the next patch of the last tag.
#
#   scripts/release.sh publish [PR]
#       With a pull request number: waits for its checks, merges it into main
#       (merge commit) and goes on. Without one: releases what is on main now.
#       Then waits for the GitHub Pages deploy of that commit, checks the pages
#       online, creates the annotated tag vX.Y.Z (version read from main's
#       package.json), pushes it and creates the GitHub Release with generated
#       notes. Pushing main deploys the site: run it only when asked to.
#
# It never force-pushes and never moves an existing tag. The checks before a
# release are the pull request's CI (lint, build, API, unit, full E2E).

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

REMOTE="${REMOTE:-origin}"
PAGES_BASE="${PAGES_BASE:-https://coachgodzup.github.io/palazzo_derivate}"
VERSION_FILES=(package.json package-lock.json server/pyproject.toml server/uv.lock)

die() {
  echo "error: $*" >&2
  exit 1
}

usage() {
  sed -n '2,20p' "$0" | sed 's/^# \{0,1\}//'
}

need() {
  command -v "$1" >/dev/null || die "$1 not found"
}

last_tag() {
  git describe --tags --abbrev=0 --match 'v[0-9]*' "$REMOTE/main" 2>/dev/null || echo "v0.0.0"
}

next_patch() {
  local tag="${1#v}"
  local major minor patch
  IFS=. read -r major minor patch <<<"$tag"
  echo "$major.$minor.$((patch + 1))"
}

# --- bump ---------------------------------------------------------------------

bump() {
  need npm
  need uv
  git fetch -q --tags "$REMOTE"
  local version="${1:-}"
  [[ -n "$version" ]] || version="$(next_patch "$(last_tag)")"
  [[ "$version" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || die "not a semver version: $version"
  git rev-parse -q --verify "refs/tags/v$version" >/dev/null && die "tag v$version already exists"
  git diff --quiet -- "${VERSION_FILES[@]}" || die "uncommitted changes in the version files"

  local current
  current="$(node -p 'require("./package.json").version')"
  echo "▶ $current → $version"
  npm version "$version" --no-git-tag-version --allow-same-version >/dev/null
  sed -i.bak -E "s/^version = \"[^\"]+\"/version = \"$version\"/" server/pyproject.toml
  rm -f server/pyproject.toml.bak
  UV_PROJECT_ENVIRONMENT=.venv uv lock --project server -q

  git add -- "${VERSION_FILES[@]}"
  git commit -q -m "chore(release): v$version"
  echo "▶ Committed $(git log --oneline -1)"
  echo "  Push the branch, then: scripts/release.sh publish <PR>"
}

# --- publish ------------------------------------------------------------------

wait_deploy() {
  local sha="$1" run=""
  echo "▶ Looking for the Pages deploy of ${sha:0:7}"
  for _ in $(seq 1 36); do
    run="$(gh run list --workflow=deploy-pages.yml --branch main --limit 10 \
      --json databaseId,headSha --jq ".[] | select(.headSha == \"$sha\") | .databaseId" | head -n 1)"
    [[ -n "$run" ]] && break
    sleep 5
  done
  [[ -n "$run" ]] || die "no deploy run found for ${sha:0:7}"
  echo "▶ Waiting for deploy run $run"
  gh run watch "$run" --exit-status --interval 10 >/dev/null
  echo "  ✓ deploy run $run"
}

check_pages() {
  local sha="$1" failed=0 code url
  echo "▶ Checking the pages online"
  for path in / /demo-3/; do
    url="${PAGES_BASE}${path}?deploy=${sha:0:7}"
    code=""
    for _ in $(seq 1 12); do
      code="$(curl -fsS -o /dev/null -w '%{http_code}' "$url" 2>/dev/null || true)"
      [[ "$code" == "200" ]] && break
      sleep 5
    done
    if [[ "$code" == "200" ]]; then
      echo "  ✓ $PAGES_BASE$path"
    else
      echo "  ✗ $PAGES_BASE$path (HTTP ${code:-no answer})" >&2
      failed=1
    fi
  done
  [[ "$failed" -eq 0 ]] || die "pages not online: no tag created"
}

publish() {
  need gh
  need curl
  gh auth status >/dev/null 2>&1 || die "gh is not logged in: run 'gh auth login'"
  local pr="${1:-}"

  if [[ -n "$pr" ]]; then
    [[ "$(gh pr view "$pr" --json state --jq .state)" == "OPEN" ]] || die "PR #$pr is not open"
    echo "▶ Waiting for the checks of PR #$pr"
    gh pr checks "$pr" --watch --fail-fast --interval 20 >/dev/null || die "PR #$pr checks failed"
    echo "  ✓ checks"
    echo "▶ Merging PR #$pr into main"
    gh pr merge "$pr" --merge
  fi

  git fetch -q --tags "$REMOTE" main
  local sha version tag
  sha="$(git rev-parse "$REMOTE/main")"
  version="$(git show "$REMOTE/main:package.json" | node -p 'JSON.parse(require("fs").readFileSync(0)).version')"
  tag="v$version"
  git rev-parse -q --verify "refs/tags/$tag" >/dev/null &&
    die "tag $tag already exists: bump the version first (scripts/release.sh bump)"
  echo "▶ Releasing $tag at ${sha:0:7}"

  wait_deploy "$sha"
  check_pages "$sha"

  git tag -a "$tag" -m "Le Mille e Una Derivata $tag" "$sha"
  git push -q "$REMOTE" "$tag"
  echo "  ✓ tag $tag pushed"
  gh release create "$tag" --title "$tag" --generate-notes --verify-tag >/dev/null
  [[ "$(git rev-parse "$tag^{commit}")" == "$sha" ]] || die "tag $tag does not point at ${sha:0:7}"
  echo "  ✓ $(gh release view "$tag" --json url --jq .url)"
  echo "  ✓ $PAGES_BASE/"
}

case "${1:-}" in
  bump)
    shift
    bump "$@"
    ;;
  publish)
    shift
    publish "$@"
    ;;
  -h | --help | "")
    usage
    ;;
  *)
    die "unknown command: $1 (see --help)"
    ;;
esac
