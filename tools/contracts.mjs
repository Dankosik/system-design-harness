import path from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { execFileSync } from 'node:child_process';
import os from 'node:os';
import fs from 'node:fs';
import SwaggerParser from '@apidevtools/swagger-parser';
import Ajv from 'ajv';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import { parseData, root } from './snapshot.mjs';

export const schema = (name) =>
  JSON.parse(fs.readFileSync(path.join(root, 'schemas', name + '.schema.json')));
export const draft7 = addFormats(new Ajv({ allErrors: true, strictTypes: false }));
export function validate(ajv, definition, value, file) {
  const valid = ajv.compile(definition);
  if (!valid(value)) throw Error(file + ': ' + ajv.errorsText(valid.errors, { dataVar: '' }));
}

function stateTable(table, file, errors) {
  const ids = new Set();
  for (const row of table.transitions ?? table) {
    const id = file + ' ' + row.id;
    if (!row.id || ids.has(row.id)) errors.push(id + ': missing or duplicate transition ID');
    ids.add(row.id);
    for (const key of ['entity', 'from', 'command', 'target', 'result', 'after']) {
      if (!row[key]) errors.push(id + ': missing ' + key);
    }
    const entity = table.entities?.[row.entity];
    if (table.entities && !entity) errors.push(id + ': unknown entity');
    if (entity && (!entity.states.includes(row.from) || !entity.states.includes(row.after))) {
      errors.push(id + ': unknown state');
    }
    if (!['allowed', 'forbidden'].includes(row.verdict)) errors.push(id + ': invalid verdict');
    if (row.verdict === 'forbidden' && (row.after !== row.from || row.revision_delta !== 0)) {
      errors.push(id + ': forbidden transition changes state or revision');
    }
    if (row.revision_delta != null && (!Number.isInteger(row.revision_delta) || row.revision_delta < 0)) {
      errors.push(id + ': invalid revision delta');
    }
    if (entity?.terminal_states?.includes(row.from) && row.from !== row.after) {
      errors.push(id + ': left terminal state');
    }
  }
  if (!ids.size) errors.push(file + ': no transitions');
  return ids.size;
}

// Cases select an operation from an observed starting state. Expected row
// IDs and outcomes are checked only after resolving all competing guards.
export function transitionCases(table, cases) {
  const rows = table.transitions ?? table;
  const ajv = addFormats(new Ajv2020());
  if (!Array.isArray(cases) || !cases.length) throw Error('Expected transition cases');
  for (const test of cases) {
    const candidates = rows.filter(
      (r) => r.entity === test.entity && r.command === test.command && r.from === test.from,
    );
    const matches = candidates.filter((r) => {
      if (r.guard === undefined) return true;
      if (typeof r.guard === 'string') throw Error(r.id + ': prose guard needs independent evaluation');
      return ajv.validate(r.guard, test.input);
    });
    if (matches.length !== 1) throw Error(test.id + ': matched ' + matches.length + ' transitions');
    const actual = matches[0];
    for (const key of ['id', 'after', 'verdict', 'result', 'revision_delta']) {
      if (!Object.hasOwn(test, key) || !isDeepStrictEqual(actual[key], test[key])) {
        throw Error(test.id + ': unexpected ' + key + ' from ' + actual.id);
      }
    }
  }
  return cases.length;
}

async function openApi(doc, file, operations) {
  if (!doc.openapi.startsWith('3.1.')) throw Error('Expected OpenAPI 3.1');
  // No network or filesystem resolution from package-controlled references.
  const seen = new Set();
  function localRefs(value) {
    if (!value || typeof value !== 'object' || seen.has(value)) return;
    seen.add(value);
    if (typeof value.$ref === 'string' && !value.$ref.startsWith('#')) {
      throw Error('Only local OpenAPI references are supported. Bundle the document first.');
    }
    for (const child of Object.values(value)) localRefs(child);
  }
  localRefs(doc);
  const resolved = await SwaggerParser.validate(structuredClone(doc), {
    resolve: { external: false, file: false, http: false },
  });
  const ajv = addFormats(new Ajv2020({ strict: false, allErrors: true, logger: false }));
  ajv.addSchema(doc, 'urn:harness:api');
  for (const name of Object.keys(doc.components?.schemas ?? {})) {
    ajv.compile({ $ref: 'urn:harness:api#/components/schemas/' + name });
  }
  const methods = new Set(['get', 'head', 'post', 'put', 'patch', 'delete', 'options', 'trace']);
  const local = new Map();
  for (const route of Object.values(resolved.paths ?? {})) {
    for (const [method, op] of Object.entries(route)) {
      if (!methods.has(method)) continue;
      if (!op.operationId) throw Error('Missing operationId for ' + method);
      if (local.has(op.operationId)) throw Error('Duplicate operationId ' + op.operationId);
      local.set(op.operationId, op);
      operations.add(op.operationId);
    }
  }
  return (meta, data) => {
    const op = local.get(meta.operationId);
    if (!op || meta.version !== doc.info.version) throw Error('Unbound operation or version');
    let body;
    if (meta.direction === 'request') body = op.requestBody;
    else if (meta.direction === 'response' && meta.status != null) {
      body = op.responses[meta.status] ?? op.responses[String(meta.status)[0] + 'XX'] ?? op.responses.default;
    }
    const types = Object.keys(body?.content ?? {});
    const type = meta.mediaType ?? (types.length === 1 ? types[0] : null);
    const selected = body?.content?.[type]?.schema;
    if (selected === undefined) throw Error('No matching direction, status or media type');
    if (type === 'application/problem+json' && data?.status != null && data.status !== Number(meta.status)) {
      throw Error('Problem status differs from HTTP response');
    }
    const name = Object.keys(resolved.components?.schemas ?? {}).find(
      (k) => resolved.components.schemas[k] === selected,
    );
    if (meta.schema && meta.schema !== name)
      throw Error('Example schema does not match the operation binding');
    const target = name ? { $ref: 'urn:harness:api#/components/schemas/' + name } : selected;
    validate(ajv, target, data, file + ' ' + meta.operationId);
  };
}

function compileProto(dir, files) {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-proto-'));
  try {
    execFileSync(
      'protoc',
      [
        '-I',
        '.',
        '--descriptor_set_out=' + path.join(temp, 'contract.pb'),
        ...files.map((f) => './' + path.relative('03-contracts', f)),
      ],
      { cwd: path.join(dir, '03-contracts'), stdio: 'pipe' },
    );
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
}

export async function contracts(dir, names, report) {
  const files = names.filter((f) => f.startsWith('03-contracts/'));
  const api = new Map(),
    examples = new Map(),
    operations = new Set();
  const proto = files.filter((f) => f.endsWith('.proto'));
  const counts = { openapi: 0, examples: 0, transitions: 0, proto: 0 };
  report.contracts = counts;
  for (const file of files) {
    if (!/\.(?:json|ya?ml)$/.test(file)) continue;
    try {
      const doc = parseData(file, fs.readFileSync(path.join(dir, file), 'utf8'));
      if (doc?.openapi) {
        api.set(file, await openApi(doc, file, operations));
        counts.openapi++;
      } else if (doc?._meta?.contract && Object.hasOwn(doc, 'payload')) {
        examples.set(file, doc);
      } else if (doc?.transitions || file.endsWith('/state-transitions.json')) {
        counts.transitions += stateTable(doc, file, report.errors);
        if (doc.cases)
          counts.transitionCases = (counts.transitionCases ?? 0) + transitionCases(doc, doc.cases);
        report.manual.push(file + ': review uncovered operations and guards beyond the supplied cases');
      } else if (doc?.$schema) {
        const dialect = doc.$schema;
        if (dialect.includes('2020-12')) addFormats(new Ajv2020()).compile(doc);
        else if (dialect === 'http://json-schema.org/draft-07/schema#') draft7.compile(doc);
        else throw Error('Unsupported schema dialect ' + dialect);
      } else report.manual.push(file + ': parsed only, verify dialect and bindings');
    } catch (e) {
      report.errors.push(file + ': ' + e.message);
    }
  }
  for (const [file, { _meta, payload }] of examples) {
    try {
      const validator = api.get(path.join(path.dirname(file), _meta.contract));
      if (!validator) throw Error('Unknown or invalid OpenAPI document');
      validator(_meta, payload);
      counts.examples++;
    } catch (e) {
      report.errors.push(file + ': ' + e.message);
    }
  }
  if (proto.length) {
    try {
      compileProto(dir, proto);
      counts.proto = proto.length;
      report.manual.push('Protobuf compiled. Check message fixtures and wire outcomes separately.');
    } catch (e) {
      report.errors.push('protoc: ' + e.message);
    }
  }
  for (const f of files) {
    if (!/\.(?:proto|json|ya?ml|sql)$/.test(f)) report.manual.push(f + ': verify contract separately');
  }
  return operations;
}
