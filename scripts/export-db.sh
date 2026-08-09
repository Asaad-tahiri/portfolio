#!/usr/bin/env bash
# =============================================================================
# export-db.sh — Export de la base PostgreSQL locale vers backup.sql
#
# Usage :
#   bash scripts/export-db.sh              # Export dans backup.sql
#   bash scripts/export-db.sh mon-backup   # Export dans mon-backup.sql
#
# Prérequis : le conteneur Docker portfolio-db doit être en cours d'exécution.
#   pnpm db:start
# =============================================================================

set -e

CONTAINER="portfolio-db"
DB_USER="portfolio"
DB_NAME="portfolio"
OUTPUT="${1:-backup}.sql"

# Vérifier que le conteneur tourne
RUNNING=$(docker inspect --format='{{.State.Running}}' "$CONTAINER" 2>/dev/null || echo "false")
if [ "$RUNNING" != "true" ]; then
  echo "❌ Le conteneur $CONTAINER n'est pas en cours d'exécution."
  echo "   Lancez-le avec : pnpm db:start"
  exit 1
fi

echo "📦 Export de la base $DB_NAME vers $OUTPUT…"

docker exec "$CONTAINER" pg_dump \
  --username "$DB_USER" \
  --no-password \
  --clean \
  --if-exists \
  --no-owner \
  --no-acl \
  "$DB_NAME" > "$OUTPUT"

LINES=$(wc -l < "$OUTPUT" | tr -d ' ')
echo "✅ Export terminé — $OUTPUT ($LINES lignes)"
echo ""
echo "Pour importer dans Neon :"
echo "  psql \"\$DATABASE_URL\" < $OUTPUT"
echo ""
echo "Pour importer en local :"
echo "  docker exec -i $CONTAINER psql -U $DB_USER $DB_NAME < $OUTPUT"
