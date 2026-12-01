#!/usr/bin/env bash
# Full test run for a Hollowgate release. Run from anywhere:  bash dev/run_tests.sh
# Builds the new release, rebuilds the previous release from git HEAD, runs every test in a scratch folder (dev/out),
# then prints a verdict. Exit code 0 = safe to release, 1 = do not release.
set -u
DEV="$(cd "$(dirname "$0")" && pwd)"; ROOT="$(dirname "$DEV")"; OUT="$DEV/out"; T="$DEV/tests"
cd "$ROOT"
python3 dev/build.py || { echo "VERDICT: FAIL (build)"; exit 1; }
node --check "$OUT/bundle.js" || { echo "VERDICT: FAIL (syntax)"; exit 1; }

# scratch folder the tests run in
rm -rf "$OUT/site" "$OUT/prev" "$OUT/logs"; mkdir -p "$OUT/site" "$OUT/prev/site" "$OUT/logs"
cp index.html favicon.svg icon-192.png icon-512.png apple-touch-icon.png site.webmanifest "$OUT/site/"
cp "$T"/fixtures/*.html "$OUT/"
( cd "$OUT" && python3 "$T/wrap.py" )

# previous release = git HEAD (what is live now)
PREV_TREE="$OUT/prev/tree"; rm -rf "$PREV_TREE"; mkdir -p "$PREV_TREE"
if git cat-file -e HEAD:dev/build.py 2>/dev/null; then
  git archive HEAD dev/src dev/build.py index.html | tar -x -C "$PREV_TREE"
  ( cd "$PREV_TREE" && python3 dev/build.py >/dev/null ) && cp "$PREV_TREE/dev/out/hollowgate_v3.html" "$OUT/prev/hollowgate_v3.html"
  cp "$PREV_TREE/index.html" "$OUT/prev/site/index.html"
elif git cat-file -e HEAD:index.html 2>/dev/null; then
  git show HEAD:index.html > "$OUT/prev/site/index.html"
fi

TESTS="smoke3 v2test v25test trtest bptest awtest patchtest tdend recover movetest incident samelineage sitetest webtest upgrade ${EXTRA_TESTS:-}"
# any test added later as dev/tests/new_*.js runs automatically
for f in "$T"/new_*.js; do [ -e "$f" ] && TESTS="$TESTS $(basename "$f" .js)"; done
cd "$OUT"
for t in $TESTS; do
  echo "=== $t"; timeout 300 node "$T/$t.js" > "logs/$t.log" 2>&1; echo "exit $?" >> "logs/$t.log"; tail -8 "logs/$t.log" | cut -c1-220
done
for m in local cloud newdevice; do
  echo "=== migreal $m"; timeout 300 node "$T/migreal.js" $m > "logs/migreal_$m.log" 2>&1; echo "exit $?" >> "logs/migreal_$m.log"; tail -3 "logs/migreal_$m.log" | cut -c1-220
done
python3 "$T/check.py" "$OUT/logs"
