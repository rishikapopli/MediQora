#!/bin/sh
# Daily backup of the database and encrypted uploads. The storage key is NOT included: keep it somewhere else.
# Example cron line:  15 3 * * *  /srv/mediqora/deploy/backup.sh
set -eu
cd /srv/mediqora/backend
set -a; . /etc/mediqora.env; set +a
export MEDIQORA_DATA
.venv/bin/python -m mediqora.backup /var/backups/mediqora
# Keep 14 days.
find /var/backups/mediqora -maxdepth 1 -name 'mediqora-*' -mtime +14 -exec rm -rf {} +
