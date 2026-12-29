#!/usr/bin/env node
import { board } from './board.mjs';
import { checkSql } from './postgres.mjs';
import { checkPackage } from './package.mjs';
import { builderBrief, diff, project, snapshot, verify } from './snapshot.mjs';

const { PROJECT, STAGE, REV, FROM, TO, FRAME, PG_IMAGE } = process.env;
const command = process.argv[2];
try {
  const ctx = project(PROJECT);
  let result;
  switch (command) {
    case 'snapshot':
      if (REV) verify(ctx, REV);
      result = snapshot(ctx, STAGE || 'inputs');
      if (REV) verify(ctx, REV);
      break;
    case 'diff':
      diff(ctx, FROM, TO);
      break;
    case 'verify-snapshot':
    case 'verify-lock': {
      const after = command === 'verify-lock';
      result = verify(ctx, REV, after);
      if (after) {
        const report = await checkPackage(ctx, 'candidate');
        if (report.errors.length) throw Error(report.errors.join('\n'));
        verify(ctx, REV, true);
      }
      break;
    }
    case 'builder-brief':
      console.log(builderBrief(ctx, REV));
      break;
    case 'check-package':
      if (REV) verify(ctx, REV);
      result = await checkPackage(ctx, STAGE || 'candidate');
      if (REV) verify(ctx, REV);
      if (result.errors.length) process.exitCode = 1;
      break;
    case 'check-sql':
      result = await checkSql(ctx, PG_IMAGE);
      break;
    case 'board':
    case 'board-show':
    case 'board-overview':
    case 'board-status':
    case 'board-stop':
      result = await board(ctx, command, FRAME);
      break;
    default:
      throw Error('Unknown harness command ' + command);
  }
  if (result) console.log(JSON.stringify(result, null, 2));
} catch (e) {
  if (command === 'check-package')
    console.log(JSON.stringify({ stage: STAGE || 'candidate', errors: [e.message] }));
  else console.error(command + ': ' + (e.stderr || e.message));
  process.exitCode = 1;
}
