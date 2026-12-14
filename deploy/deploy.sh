#!/bin/sh
# Put what is on GitHub's main branch live: the VPS pulls it and rebuilds the container. Saves are untouched
# (they are in a Docker volume). Run from the project folder, after pushing:  npm run deploy
# HM_VPS names the server as your ssh config knows it.
set -e
HOST="${HM_VPS:-ssh_bb}"
ssh "$HOST" 'cd /opt/hearthmark && git pull --ff-only && docker compose -f docker-compose.vps.yml up -d --build && docker image prune -f >/dev/null && sleep 3 && curl -fsS http://127.0.0.1:3009/api/health && echo " live"'
