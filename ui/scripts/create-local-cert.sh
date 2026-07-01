#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

mkdir -p certs

hosts=(localhost 127.0.0.1 ::1)

if command -v hostname >/dev/null 2>&1; then
  host_name="$(hostname 2>/dev/null || true)"
  if [[ -n "$host_name" ]]; then
    hosts+=("$host_name" "$host_name.local")
  fi

  for ip in $(hostname -I 2>/dev/null || true); do
    if [[ -n "$ip" ]]; then
      hosts+=("$ip")
    fi
  done
fi

unique_hosts=()
for host in "${hosts[@]}"; do
  [[ -z "$host" ]] && continue

  seen=false
  for existing_host in "${unique_hosts[@]}"; do
    if [[ "$existing_host" == "$host" ]]; then
      seen=true
      break
    fi
  done

  if [[ "$seen" == false ]]; then
    unique_hosts+=("$host")
  fi
done

echo "Installing mkcert local CA if needed..."
mkcert -install

echo "Generating local HTTPS certificate for: ${unique_hosts[*]}"
mkcert \
  -key-file certs/umf-local-key.pem \
  -cert-file certs/umf-local.pem \
  "${unique_hosts[@]}"

echo
echo "Created:"
echo "  ui/certs/umf-local.pem"
echo "  ui/certs/umf-local-key.pem"
echo
echo "Use:"
echo "  pnpm --filter ui dev:https"
echo "  pnpm --filter ui build && pnpm --filter ui preview:https"
