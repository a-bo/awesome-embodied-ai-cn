import fs from 'node:fs';

const HASH = /^[a-f0-9]{64}$/;
const FORBIDDEN = /(?:navigation_success|\bSPL\b|policy_quality|benchmark_result|success_rate)/i;

export function validate(record) {
  const errors = [];
  if (!record || typeof record !== 'object' || Array.isArray(record)) return ['record_must_be_object'];
  if (record.kind !== 'habitat_pointnav_reset_evidence') errors.push('kind_must_match');
  if (!/^[a-z0-9_]+$/.test(record.record_id || '')) errors.push('record_id_must_be_lower_snake_case');
  if (!['blocked', 'observed'].includes(record.status)) errors.push('status_must_be_blocked_or_observed');
  if (!HASH.test(record.source?.config_sha256 || '')) errors.push('config_sha256_must_be_lowercase_sha256');
  if (!record.source?.habitat_lab_revision || !record.source?.habitat_sim_revision) errors.push('source_revisions_required');
  if (!['headless', 'windowed'].includes(record.runtime?.render_mode)) errors.push('render_mode_invalid');
  if (record.runtime?.reset_calls !== 0 && record.runtime?.reset_calls !== 1) errors.push('reset_calls_must_be_0_or_1');
  if (record.runtime?.action_calls !== 0) errors.push('action_calls_must_be_0');
  if (!Array.isArray(record.claims) || !record.claims.every(x => x === 'reset_observation_only')) errors.push('claims_must_be_reset_observation_only');
  if (!Array.isArray(record.not_claimed) || !['navigation_success', 'SPL', 'policy_quality', 'benchmark_result'].every(x => record.not_claimed.includes(x))) errors.push('not_claimed_boundary_missing');
  if (JSON.stringify(record).match(FORBIDDEN) && record.claims?.some(x => FORBIDDEN.test(x))) errors.push('result_claim_not_allowed');
  if (record.status === 'blocked' && (record.runtime?.reset_calls !== 0 || (record.observation_summary?.length ?? 0) !== 0)) errors.push('blocked_record_must_not_claim_observation');
  if (record.status === 'observed' && (record.runtime?.reset_calls !== 1 || !Array.isArray(record.observation_summary) || record.observation_summary.length === 0)) errors.push('observed_record_needs_one_reset_and_summary');
  return errors;
}

if (process.argv[1] && new URL(import.meta.url).pathname === process.argv[1]) {
  const file = process.argv[2];
  if (!file) throw new Error('usage: node validate-reset-record.mjs <record.json>');
  const errors = validate(JSON.parse(fs.readFileSync(file, 'utf8')));
  if (errors.length) { console.error(`INVALID ${errors.join(', ')}`); process.exitCode = 1; }
  else console.log('VALID_RESET_EVIDENCE_RECORD');
}
