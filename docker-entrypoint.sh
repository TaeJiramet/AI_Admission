#!/bin/sh
set -e

# ── Fix permissions on the data directory ──
# When Docker creates a bind mount, the directory may be owned by root.
# We fix permissions here so the database file is readable/writable.
if [ -d "/app/data" ]; then
  chown -R nextjs:nodejs /app/data 2>/dev/null || true
  chmod 755 /app/data 2>/dev/null || true
  # Ensure the SQLite file itself is writable
  if [ -f "/app/data/tcas.db" ]; then
    chown nextjs:nodejs /app/data/tcas.db 2>/dev/null || true
    chmod 664 /app/data/tcas.db 2>/dev/null || true
  fi
  # Ensure WAL/SHM files are writable (SQLite creates these at runtime)
  for f in /app/data/tcas.db-wal /app/data/tcas.db-shm /app/data/tcas.db-journal; do
    if [ -f "$f" ]; then
      chown nextjs:nodejs "$f" 2>/dev/null || true
      chmod 664 "$f" 2>/dev/null || true
    fi
  done
fi

# Start the Next.js server
exec node server.js
