#!/bin/sh
# Remplace le contenu servi si une nouvelle release est sortie ; en cas d'échec, garde l'actuel
set -e
RELEASE=https://github.com/BaT0uNeT/maylee/releases/latest/download

wget -q -T 30 -O /tmp/version.json "$RELEASE/version.json"
if cmp -s /tmp/version.json /srv/version.json; then exit 0; fi

wget -q -T 60 -O /tmp/www.zip "$RELEASE/www.zip"
rm -rf /srv/next
unzip -q /tmp/www.zip -d /srv/next
rm -rf /srv/www
mv /srv/next /srv/www
mv /tmp/version.json /srv/version.json
echo "Version servie : $(cat /srv/version.json)"
