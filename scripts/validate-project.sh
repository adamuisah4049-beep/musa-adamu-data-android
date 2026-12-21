#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="${1:?Usage: validate-project.sh PROJECT_DIR}"
command -v node >/dev/null || { echo "ERROR: Node.js is required"; exit 1; }
command -v python3 >/dev/null || { echo "ERROR: Python 3 is required"; exit 1; }

echo "Validating project at: $PROJECT_DIR"

for file in app.js sw.js; do
  if [ -f "$PROJECT_DIR/$file" ]; then
    echo "Checking JavaScript: $file"
    node --check "$PROJECT_DIR/$file"
  fi
done

if [ -f "$PROJECT_DIR/manifest.json" ]; then
  echo "Checking manifest.json"
  python3 -m json.tool "$PROJECT_DIR/manifest.json" >/dev/null
fi

python3 - "$PROJECT_DIR" <<'PY'
import sys
from pathlib import Path
from html.parser import HTMLParser

root = Path(sys.argv[1])
html_files = list(root.rglob("*.html"))
if not html_files:
    raise SystemExit("ERROR: No HTML files found")

class Checker(HTMLParser):
    def __init__(self, path):
        super().__init__(convert_charrefs=True)
        self.path = path
        self.ids = set()
        self.duplicates = []
        self.refs = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        ident = attrs.get("id")
        if ident:
            if ident in self.ids:
                self.duplicates.append(ident)
            self.ids.add(ident)
        for key in ("src", "href"):
            value = attrs.get(key, "")
            if value and not value.startswith(("#", "http://", "https://", "data:", "mailto:", "tel:", "javascript:")):
                self.refs.append(value.split("?", 1)[0].split("#", 1)[0])

errors = []
for html in html_files:
    checker = Checker(html)
    checker.feed(html.read_text(encoding="utf-8"))
    if checker.duplicates:
        errors.append(f"{html}: duplicate IDs: {', '.join(sorted(set(checker.duplicates)))}")
    for ref in checker.refs:
        if not ref:
            continue
        target = (html.parent / ref).resolve()
        if not target.exists():
            errors.append(f"{html}: missing local asset: {ref}")

if errors:
    print("\n".join(errors), file=sys.stderr)
    raise SystemExit(1)

print(f"HTML checks passed ({len(html_files)} file(s)); no duplicate IDs or missing local assets found.")
PY

echo "Project validation passed."
