#!/usr/bin/env bash
# Codespaces opens this local welcome file even when the browser blocks new tabs.
set -eu
cd "$(dirname "$0")/../.."
log=/tmp/portfolio-editor.log

ready() {
  curl --silent --fail --max-time 1 http://127.0.0.1:4173/ | grep -q '<title>Portfolio editor</title>'
}

if ! ready; then
  nohup node .devcontainer/editor/server.mjs >"$log" 2>&1 </dev/null &
  pid=$!
  for _ in {1..50}; do
    if ready || ! kill -0 "$pid" 2>/dev/null; then break; fi
    sleep 0.2
  done
fi

if ! ready; then
  cat > OPEN-EDITOR.md <<'HELP'
# The portfolio editor could not start

Open this repository as **chrisongtina**. In **Terminal → New Terminal**, run

    bash .devcontainer/editor/start.sh

The terminal will print a link or the startup error. Keep port 4173 private.
HELP
  cat OPEN-EDITOR.md
  tail -n 15 "$log"
  exit 1
fi

url=http://127.0.0.1:4173
if [[ -n "${CODESPACE_NAME:-}" ]]; then
  url="https://${CODESPACE_NAME}-4173.${GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN:-app.github.dev}"
fi

cat > OPEN-EDITOR.md <<EOF2
# [Open the portfolio editor]($url)

If the editor didn't open automatically, follow the link above in a new browser tab.
In a text editor, hold Ctrl (Windows) or Command (Mac) while clicking.

You can also open **Ports → 4173 → Open in Browser**. Keep the port **Private**.

Click text to edit. Open a project to change its photos.
Use **Preview** to check the layout, then **Publish** when you're ready to go live.
EOF2
printf 'Open the private portfolio editor in your browser at %s\n' "$url"
