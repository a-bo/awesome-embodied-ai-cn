import assert from "node:assert/strict";
import { validateResetRecord } from "../validate-reset-record.mjs";

const valid = {
  record_id: "robosuite_lift_reset_fixture_a",
  source: { robosuite_ref: "v1.5.1", mujoco_version: "3.2.0", python_version: "3.11.0" },
  contract: { environment: "Lift", robots: ["Panda"], renderer: "none", use_camera_obs: false },
  reset: { attempted: false, outcome: "blocked", stopped_at: "R0", reason: "dependency absent", observation_items: [], action_calls: 0 },
  claim_boundary: "reset evidence only; no policy, reward, rollout, training, or hardware claim"
};

const cases = [
  ["accepts a blocked zero-action record", () => validateResetRecord(valid)],
  ["rejects non-object record", () => validateResetRecord(null)],
  ["rejects unknown top-level data", () => validateResetRecord({ ...valid, reward: 1 })],
  ["rejects a different task", () => validateResetRecord({ ...valid, contract: { ...valid.contract, environment: "Stack" } })],
  ["rejects a different robot", () => validateResetRecord({ ...valid, contract: { ...valid.contract, robots: ["Sawyer"] } })],
  ["rejects any action call", () => validateResetRecord({ ...valid, reset: { ...valid.reset, action_calls: 1 } })],
  ["rejects a blocked record with invented observations", () => validateResetRecord({ ...valid, reset: { ...valid.reset, observation_items: [{ key: "robot0_eef_pos" }] } })],
  ["rejects a stopped record without a phase", () => validateResetRecord({ ...valid, reset: { ...valid.reset, stopped_at: "R5" } })],
  ["requires observations for passed reset", () => validateResetRecord({ ...valid, reset: { attempted: true, outcome: "passed", observation_items: [], action_calls: 0 } })],
  ["accepts a passed observed reset", () => validateResetRecord({ ...valid, reset: { attempted: true, outcome: "passed", observation_items: [{ key: "robot0_eef_pos", dtype: "float64", shape: [3], finite_check: "passed" }], action_calls: 0 } })]
];

let passed = 0;
for (const [name, run] of cases) {
  if (name.startsWith("accepts")) assert.doesNotThrow(run, name);
  else assert.throws(run, name);
  passed += 1;
}
console.log(passed + " acceptance tests passed");
