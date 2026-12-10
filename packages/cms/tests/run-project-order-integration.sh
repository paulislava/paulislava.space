#!/bin/sh
set -eu
ROOT=$(CDPATH= cd -- "$(dirname -- "$0")/../../.." && pwd)
WORK=$(mktemp -d "${TMPDIR:-/tmp}/paulislava-cms-test.XXXXXX")
rsync -a --exclude=node_modules --exclude=dist --exclude=.env --exclude=.tmp --exclude=build "$ROOT/packages/cms/" "$WORK/"
ln -s "$ROOT/node_modules" "$WORK/node_modules"
# The repository's include pattern misses TypeScript files when mktemp's directory has a suffix.
node - "$WORK/tsconfig.json" <<'NODE'
const fs = require('node:fs');
const file = process.argv[2];
const config = JSON.parse(fs.readFileSync(file, 'utf8'));
config.include = ['config/**/*.ts', 'src/**/*.ts', 'src/**/*.json'];
config.compilerOptions.incremental = false;
fs.writeFileSync(file, JSON.stringify(config));
NODE
cd "$WORK"
./node_modules/.bin/tsc -p tsconfig.json
DATABASE_CLIENT=sqlite HOST=127.0.0.1 PORT="${TEST_CMS_PORT:-15337}" \
APP_KEYS=test1,test2 API_TOKEN_SALT=testapisalt ADMIN_JWT_SECRET=testadminsecret \
TRANSFER_TOKEN_SALT=testtransfersalt JWT_SECRET=testjwtsecret \
ENCRYPTION_KEY=0123456789abcdef0123456789abcdef STRAPI_TELEMETRY_DISABLED=true \
node "$ROOT/packages/cms/tests/project-order.integration.cjs"
printf 'Isolated test directory: %s\n' "$WORK"
