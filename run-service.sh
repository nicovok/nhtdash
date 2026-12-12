#!/usr/bin/env bash
set -euo pipefail

DIR="$(cd "$(dirname "$0")" && pwd)"
UNIT_DIR="$HOME/.config/systemd/user"

mkdir -p "$UNIT_DIR"
cat >"$UNIT_DIR/nhtdash.service" <<UNIT
[Unit]
Description=nhtdash kiosk
PartOf=graphical-session.target
After=graphical-session.target

[Service]
WorkingDirectory=$DIR
ExecStart=$DIR/nhtdash $*
Restart=always
RestartSec=5
KillMode=process

[Install]
WantedBy=graphical-session.target
UNIT

systemctl --user daemon-reload
systemctl --user restart nhtdash
systemctl --user --no-pager status nhtdash
