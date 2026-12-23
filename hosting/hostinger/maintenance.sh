#!/bin/sh
# Install this file outside the web root as cyrune-private/maintenance.sh.
set -eu
umask 077
site_dir="$(cd -P "$(/usr/bin/dirname "$0")/.." && pwd)"
test -f "$site_dir/cyrune-private/cyrune.sqlite"
/usr/bin/touch "$site_dir/cyrune-private/last-start"
cd "$site_dir/hbuilds"
entry="$(/usr/bin/readlink -f current/nodejs/server/hostinger-node.mjs)"
test -f "$entry"
/opt/alt/alt-nodejs24/root/bin/node --env-file=config/.env "$entry" maintain
/usr/bin/touch "$site_dir/cyrune-private/last-run"
