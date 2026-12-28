#!/bin/sh
sh /app/update.sh
while sleep 300; do sh /app/update.sh; done &
exec caddy run --config /etc/caddy/Caddyfile
