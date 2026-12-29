import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { setTimeout as wait } from 'node:timers/promises';
import { inventory, parseData } from './snapshot.mjs';

export const planFile = '05-verification/postgres.json';

function docker(args) {
  return execFileSync('docker', args, { timeout: 60000, stdio: 'pipe', encoding: 'utf8' }).trim();
}

function checkCase(test) {
  if (!test.id || !test.sql?.trim() || !test.role?.trim())
    throw Error('Each SQL case needs id, role and sql');
  if (test.sqlstate !== undefined && !/^[0-9A-Z]{5}$/.test(test.sqlstate))
    throw Error('Invalid expected SQLSTATE');
  if (!test.sqlstate && !test.expect?.trim()) throw Error(test.id + ': supply a boolean expect expression');
  const role = '"' + test.role.replaceAll('"', '""') + '"';
  const sql = ['BEGIN', 'SET LOCAL ROLE ' + role];
  if (test.before) sql.push(test.before);
  if (test.sqlstate) {
    // The exception handler covers just the action. Setup and permission errors
    // outside that block cannot satisfy an expected constraint violation.
    const tag = '$case_' + randomUUID().replaceAll('-', '') + '$';
    sql.push(`DO ${tag}
      BEGIN
        BEGIN
          ${test.sql};
        EXCEPTION WHEN SQLSTATE '${test.sqlstate}' THEN RETURN;
        END;
        RAISE EXCEPTION 'expected SQLSTATE ${test.sqlstate}';
      END
    ${tag}`);
  } else sql.push(test.sql);
  if (test.expect) sql.push('SELECT (' + test.expect + ') IS TRUE');
  sql.push('ROLLBACK');
  return sql;
}

export async function checkSql(ctx, image) {
  if (!image) throw Error('Choose a locally installed PostgreSQL image with PG_IMAGE');
  const receipt = path.join(ctx.state, 'postgres.json');
  fs.rmSync(receipt, { force: true });
  const before = inventory(ctx.dir, 'inputs');
  const read = (f) => {
    if (!Object.hasOwn(before.hashes, f)) throw Error('Missing input: ' + f);
    return fs.readFileSync(path.join(ctx.dir, f), 'utf8');
  };
  const plan = parseData(planFile, read(planFile));
  const order = plan.files;
  if (
    !Array.isArray(order) ||
    !order.length ||
    new Set(order).size !== order.length ||
    order.some((f) => typeof f !== 'string' || !f.endsWith('.sql'))
  )
    throw Error('Expected ordered SQL files');
  for (const f of Object.keys(before.hashes)) {
    if (f.startsWith('03-contracts/') && f.endsWith('.sql') && !order.includes(f))
      throw Error('Unlisted DDL ' + f);
  }
  const ddl = order.map(read);
  if (
    !Array.isArray(plan.cases) ||
    !plan.cases.length ||
    new Set(plan.cases.map((t) => t.id)).size !== plan.cases.length
  )
    throw Error('Expected SQL cases with unique IDs');
  const tests = plan.cases.map(checkCase);
  const imageId = docker(['image', 'inspect', '--format', '{{.Id}}', '--', image]);
  if (!/^sha256:[a-f0-9]{64}$/.test(imageId)) throw Error('Expected one installed image');
  const container = docker([
    'run',
    '--rm',
    '--detach',
    '--pull=never',
    '--network=none',
    '--read-only',
    '--tmpfs',
    '/tmp',
    '--tmpfs',
    '/var/run/postgresql',
    '--user',
    'postgres',
    '--cap-drop=ALL',
    '--security-opt=no-new-privileges',
    '-e',
    'POSTGRES_HOST_AUTH_METHOD=trust',
    '-e',
    'PGDATA=/tmp/pgdata',
    imageId,
    'postgres',
    '-c',
    'listen_addresses=',
    '-c',
    'statement_timeout=30000',
  ]);
  try {
    const deadline = Date.now() + 30000;
    // The official image uses a temporary server for initialization.
    while (docker(['exec', container, 'cat', '/proc/1/comm']) !== 'postgres') {
      if (Date.now() > deadline) throw Error('PostgreSQL initialization timed out');
      await wait(250);
    }
    while (true) {
      try {
        docker(['exec', container, 'pg_isready', '-q', '-U', 'postgres']);
        break;
      } catch (err) {
        if (Date.now() > deadline) throw err;
        await wait(150);
      }
    }
    const psql = (commands) =>
      docker([
        'exec',
        container,
        'psql',
        '-X',
        '-qAt',
        '-v',
        'ON_ERROR_STOP=1',
        '-U',
        'postgres',
        '-d',
        'postgres',
        ...commands.flatMap((sql) => ['-c', '/* harness */ ' + sql]),
      ]);
    const server = psql(['SHOW server_version']);
    psql(ddl);
    const cases = [];
    for (const [i, sql] of tests.entries()) {
      const t = plan.cases[i];
      try {
        const output = psql(sql);
        if (t.expect && output.split('\n').at(-1) !== 't') throw Error('Expected postcondition failed');
        cases.push(t.id);
      } catch (e) {
        throw Error(t.id + ': ' + (e.stderr || e.message));
      }
    }
    if (inventory(ctx.dir, 'inputs').revision !== before.revision)
      throw Error('Inputs changed during SQL checks');
    const result = { revision: before.revision, imageId, server, files: order, cases };
    fs.mkdirSync(ctx.state, { recursive: true, mode: 0o700 });
    fs.writeFileSync(receipt, JSON.stringify(result));
    return result;
  } finally {
    docker(['rm', '-f', '-v', container]);
  }
}
