#!/usr/bin/env bash
# Upgrade the Webmention database safely, then apply repository migrations.
#
# Usage:
#   scripts/migrate-d1.sh remote|local
#
# The database is the one workers/webmention/cloudflare.config.ts binds as DB:
# production's for `remote`, and the placeholder that `cf dev` simulates for `local`.

set -euo pipefail

readonly REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$REPO_ROOT/workers/webmention"

case "${1:-}" in
  remote)
    database=b1ea6c3b-1315-4bbc-ac9b-5751c4253883
    location=(--mode production)
    ;;
  local)
    database=00000000-0000-4000-8000-000000000001
    location=(--mode staging --local)
    ;;
  *)
    printf 'usage: %s remote|local\n' "${BASH_SOURCE[0]}" >&2
    exit 64
    ;;
esac

has_column() {
  [[ $'\n'"$schema_columns"$'\n' == *$'\n'"$1"$'\n'* ]]
}

schema_json="$(
  pnpm --silent exec cf d1 raw "$database" "${location[@]}" --sql "PRAGMA table_info(webmentions)"
)"

# Parse once outside an if condition so malformed output fails before any write.
# pnpm's normal status messages must not be mixed into cf's JSON stream.
schema_columns="$(
  printf '%s' "$schema_json" | node -e '
    let input = "";
    process.stdin.setEncoding("utf8");
    process.stdin.on("data", (chunk) => (input += chunk));
    process.stdin.on("end", () => {
      const payload = JSON.parse(input);
      if (
        !Array.isArray(payload) ||
        !payload.length ||
        payload.some(
          (result) =>
            !result ||
            typeof result !== "object" ||
            result.success !== true ||
            !Array.isArray(result.results?.columns) ||
            !Array.isArray(result.results?.rows),
        )
      ) {
        throw new Error("Invalid D1 schema response");
      }
      const names = payload.flatMap(({ results }) =>
        results.rows.map((row) => row[results.columns.indexOf("name")]),
      );
      if (names.some((name) => typeof name !== "string")) {
        throw new Error("Invalid D1 schema columns");
      }
      process.stdout.write(names.join("\n"));
    });
  '
)"

# Some pre-migration installations have the table but predate mention types.
# Upgrade that known legacy shape before migrations create the related index.
if has_column id && ! has_column mention_type; then
  pnpm exec cf d1 raw "$database" "${location[@]}" \
    --sql "ALTER TABLE webmentions ADD COLUMN mention_type TEXT NOT NULL DEFAULT 'mention'"
fi

pnpm exec cf d1 migrations apply "$database" "${location[@]}" --dir ../../migrations
