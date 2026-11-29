import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const workflow = readFileSync(
  new URL('../../../.github/workflows/stevie-web-kit-unit.yml', import.meta.url),
  'utf8',
);

test('unit-test workflow cannot read secrets or write to production systems', () => {
  const forbidden = [
    /\$\{\{\s*secrets\./,
    /secrets\./,
    /pull_request_target/,
    /workflow_dispatch/,
    /\b(psql|supabase|postgres|mysql)\b/i,
    /\b(curl|wget|ssh|scp)\b/,
    /\b(aws|vercel|kubectl|docker|flyctl|wrangler|npm)\b/i,
    /contents:\s*write/,
    /id-token:/,
    /deployments:/,
    /packages:\s*write/,
    /actions:\s*write/,
    /service_role/i,
    /DATABASE_URL/,
    /SUPABASE_/,
    /OPENAI_/,
    /npm (publish|install|ci)/,
  ];
  for (const pattern of forbidden) {
    assert.doesNotMatch(workflow, pattern, pattern.toString());
  }
  assert.match(workflow, /permissions:\n {2}contents: read/);
  assert.match(workflow, /persist-credentials: false/);
  assert.match(workflow, /node --test tests\/\*\.test\.js/);
  assert.match(workflow, /GITHUB_TOKEN: ""/);
  assert.match(workflow, /GH_TOKEN: ""/);
  assert.doesNotMatch(workflow, /GITHUB_TOKEN:\s*\$\{\{/);
});
