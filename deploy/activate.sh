#!/usr/bin/env bash
set -euo pipefail

archive=${1:-/opt/wow-runtime/wow-vps-release.tgz}
case "$archive" in /opt/wow-runtime/*.tgz) ;; *) echo 'Unexpected release archive path.' >&2; exit 1 ;; esac
test -f "$archive"
release_id=$(date -u +%Y%m%dT%H%M%SZ)
release="/var/www/wowshippings/releases/$release_id"
backup="/var/backups/wowshippings/$release_id"
install -d -m 0755 "$release" "$backup" /var/www/letsencrypt
tar -xzf "$archive" -C "$release"
test -f "$release/dist/index.html"
test -f "$release/server/production.mjs"
chown -R root:root "$release"
find "$release" -type d -exec chmod 0755 {} +
find "$release" -type f -exec chmod 0644 {} +

previous=$(readlink -f /var/www/wowshippings/current || true)
for file in /etc/nginx/sites-available/wowshippings /etc/nginx/conf.d/wow-tracking-rate.conf /etc/nginx/conf.d/wow-media-types.conf /etc/nginx/conf.d/wow-compression.conf /etc/systemd/system/wow-shipping-api.service; do
  if test -f "$file"; then cp -a "$file" "$backup/$(basename "$file")"; fi
done
if test -L /etc/nginx/sites-enabled/default; then
  cp -a /etc/nginx/sites-enabled/default "$backup/default-enabled"
  unlink /etc/nginx/sites-enabled/default
fi
if ! test -f /etc/nginx/sites-available/wowshippings; then
  install -m 0644 "$release/deploy/nginx/wowshippings.conf" /etc/nginx/sites-available/wowshippings
fi
install -m 0644 "$release/deploy/nginx/wow-tracking-rate.conf" /etc/nginx/conf.d/wow-tracking-rate.conf
install -m 0644 "$release/deploy/nginx/wow-media-types.conf" /etc/nginx/conf.d/wow-media-types.conf
install -m 0644 "$release/deploy/nginx/wow-compression.conf" /etc/nginx/conf.d/wow-compression.conf
install -m 0644 "$release/deploy/wow-shipping-api.service" /etc/systemd/system/wow-shipping-api.service
ln -sfn /etc/nginx/sites-available/wowshippings /etc/nginx/sites-enabled/wowshippings
ln -sfn "$release" /var/www/wowshippings/next
mv -Tf /var/www/wowshippings/next /var/www/wowshippings/current
if ! nginx -t; then
  if test -n "$previous" && test -d "$previous"; then ln -sfn "$previous" /var/www/wowshippings/current; fi
  echo "Nginx validation failed. Configuration backup: $backup" >&2
  exit 1
fi
systemctl daemon-reload
systemctl enable --now wow-shipping-api.service
systemctl restart wow-shipping-api.service
systemctl enable nginx
systemctl reload nginx
for attempt in $(seq 1 20); do
  if curl -fsS http://127.0.0.1:3100/healthz >/dev/null; then break; fi
  sleep 1
done
curl -fsS http://127.0.0.1:3100/healthz
curl -fsSI -H 'Host: wowshippings.com' http://127.0.0.1/ | head -1
printf '\nActivated release: %s\nBackup directory: %s\n' "$release" "$backup"
