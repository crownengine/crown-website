#!/bin/bash

set -euo pipefail

# Pair each sitemap URL with a hash of the page, excluding Gatsby build noise.
indexnow_pages() {
	local rev=$1 url hash
	git grep -hoE '<loc>https://www\.crownengine\.org/([^<]*/)?</loc>' "$rev" -- 'sitemap-[0-9]*.xml' |
	sed 's/<[^>]*>//g' | sort -u | while read -r url; do
		hash=$(git show "$rev:${url#https://www.crownengine.org/}index.html" |
			awk -v RS='<' '
				/^(script|style)[[:space:]>]/ && !/application\/ld\+json/ { skip=1 }
				/^\/(script|style)>/ { skip=0; next }
				skip || /data-placeholder-image|^link rel="preload"|^meta name="generator"/ { next }
				{ gsub(/ (class|style)="[^"]*"/, ""); print }
			' | git hash-object --stdin) || return 1
		echo "$hash $url"
	done
}

indexnow() {
	local old="" new urls key attempt live payload status
	if [ -n "$PREVIOUS" ]; then
		old=$(indexnow_pages "$PREVIOUS") || return 1
	fi
	new=$(indexnow_pages gh-pages) || return 1

	# Unchanged pairs occur twice. Collapse both versions of an edited URL.
	urls=$(printf '%s\n' "$old" "$new" | sort | uniq -u | sed -n 's/^[^ ]* //p' | sort -u) || return 1
	[ -n "$urls" ] || return 0
	echo "IndexNow URLs:"
	echo "$urls"
	key=$(cat static/*.txt) || return 1
	[ -f "public/$key.txt" ] || return 1
	payload=$(jq -Rn --arg key "$key" '{host:"www.crownengine.org", key:$key, urlList:[inputs]}' <<< "$urls") || return 1

	for attempt in {1..30}; do
		live=$(curl -fsS --max-time 5 "https://www.crownengine.org/deployment.txt?v=$SOURCE_COMMIT-$attempt")
		[ "$live" = "$SOURCE_COMMIT" ] && break
		sleep 10
	done
	[ "$live" = "$SOURCE_COMMIT" ] || return 1

	status=$(curl -sS --retry 2 --max-time 10 -o /dev/null -w '%{http_code}' \
		-H 'Content-Type: application/json' -d "$payload" https://api.indexnow.org/indexnow) || return 1
	echo "IndexNow HTTP $status"
	[ "$status" = 200 ] || [ "$status" = 202 ]
}

NOCONFIRM=0
PUSH=0

while [ $# -gt 0 ]; do
	case "$1" in
	-h|--help)
		echo "Usage: $0 [options]"
		echo ""
		echo "Options:"
		echo "  --noconfirm  Skip any user confirmations."
		echo "  --push       Push changes to remote."
		echo ""
		exit 0
		;;
	--noconfirm)
		NOCONFIRM=1
		shift
		;;
	--push)
		PUSH=1
		shift
		;;
	-*)
		echo "Unknown option $1"
		exit 1
		;;
	*)
		echo "Unknown argument $1"
		exit 1
		;;
	esac
done

if [ ! -f package.json ]; then
	echo "Run this script from the website source branch."
	exit 1
fi

if ! git diff --quiet || ! git diff --cached --quiet; then
	echo "Working tree has tracked changes."
	exit 1
fi

UNTRACKED=$(git ls-files --others --exclude-standard -- ':!public')
if [ -n "${UNTRACKED}" ]; then
	echo "Working tree has untracked files."
	exit 1
fi

if [ "${NOCONFIRM}" -eq 0 ]; then
	echo "Website will be released"
	echo "Continue? [y/N]"
	read -r answer
	if [ "${answer}" != "y" ] && [ "${answer}" != "Y" ]; then
		echo "Bye."
		exit 0
	fi
fi

SOURCE_COMMIT=$(git rev-parse --short HEAD)

npm run clean
npm run build
echo 'www.crownengine.org' > ./public/CNAME

# Compare against the remote, even if a local build hasn't been pushed yet.
REMOTE=$(git ls-remote origin refs/heads/gh-pages)
PREVIOUS=${REMOTE%%[[:space:]]*}
if [ -n "$PREVIOUS" ] && ! git merge-base --is-ancestor "$PREVIOUS" gh-pages 2>/dev/null; then
	git fetch origin gh-pages:gh-pages
	PREVIOUS=$(git rev-parse FETCH_HEAD)
fi

# Keep the source scripts and dependencies available after publishing.
DEPLOY_DIR=$(mktemp -d)
if git show-ref --verify --quiet refs/heads/gh-pages; then
	git worktree add --no-checkout "$DEPLOY_DIR" gh-pages
else
	git worktree add --orphan -b gh-pages "$DEPLOY_DIR"
fi
trap 'git worktree remove --force "$DEPLOY_DIR"' EXIT

echo "$SOURCE_COMMIT" > public/deployment.txt
cp -a public/. "$DEPLOY_DIR/"
git -C "$DEPLOY_DIR" add --all
if ! git -C "$DEPLOY_DIR" diff --cached --quiet; then
	git -C "$DEPLOY_DIR" commit -m "Deploy ${SOURCE_COMMIT}"
fi

if [ "${PUSH}" -eq 1 ] && [ "$(git rev-parse gh-pages)" != "$PREVIOUS" ]; then
	git push origin gh-pages
	indexnow || echo "Warning: IndexNow notification failed." >&2
fi
