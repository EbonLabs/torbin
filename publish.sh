#!/bin/zsh
# Puts the page online:  ./publish.sh "What changed"
# Browsers keep files for ten minutes, so the page names the exact script and style it was made with. Otherwise a new page can meet an old script.
# The guide is made by tools/guide/make.py in the app's own repo, so change it there.
set -e; cd "${0:h}"; [ -n "$1" ] || { echo "Say what changed" >&2; exit 1; }
git pull -q --ff-only   # a release puts its feed, appcast.xml, here by itself
for f in site/theme.js site/front.js site/torbin.js site/theme.css site/front.css site/torbin.css guide/guide.js guide/guide.css guide/scenes.js guide/scenes.css; do sed -i '' -E "s#\"([./]*)$f(\?v=[0-9a-f]*)?\"#\"\1$f?v=$(shasum $f | cut -c1-8)\"#" index.html guide/index.html guide/*/index.html; done
for f in demo.js demo.css; do sed -i '' -E "s#\"$f(\?v=[0-9a-f]*)?\"#\"$f?v=$(shasum demo/$f | cut -c1-8)\"#" demo/index.html; done
for f in site/*.js demo/*.js guide/*.js; do node --check $f; done; git add -A; git commit -qm "$1"; git push -qu origin main; echo "Online in a minute or two"
