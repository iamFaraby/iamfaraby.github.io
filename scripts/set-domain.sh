#!/usr/bin/env bash
# Point the GitHub Pages deployment at a custom domain.
# Usage: ./scripts/set-domain.sh example.com
set -euo pipefail

DOMAIN="${1:-}"
if [ -z "$DOMAIN" ]; then
  echo "usage: $0 <domain>        e.g. $0 fingerprint-replica.site" >&2
  exit 1
fi

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
printf '%s\n' "$DOMAIN" > "$ROOT/CNAME"
echo "Wrote $ROOT/CNAME -> $DOMAIN"
echo
echo "Now add these DNS records at your registrar:"
echo
echo "  Apex ($DOMAIN):"
echo "    A      @    185.199.108.153"
echo "    A      @    185.199.109.153"
echo "    A      @    185.199.110.153"
echo "    A      @    185.199.111.153"
echo "    AAAA   @    2606:50c0:8000::153"
echo "    AAAA   @    2606:50c0:8001::153"
echo "    AAAA   @    2606:50c0:8002::153"
echo "    AAAA   @    2606:50c0:8003::153"
echo
echo "  www:"
echo "    CNAME  www  <YOUR-GITHUB-USER>.github.io"
echo
echo "Then commit and push:"
echo "  git add CNAME && git commit -m 'Set custom domain to $DOMAIN' && git push"
echo "Finally, enable 'Enforce HTTPS' in Settings -> Pages once the DNS check passes."
