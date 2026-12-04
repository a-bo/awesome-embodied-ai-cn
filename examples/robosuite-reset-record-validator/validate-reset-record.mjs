#!/usr/bin/env node
import { readFileSync } from "node:fs";

const outcomes = new Set(["passed", "blocked", "failed"]);
const phases = new Set(["R0", "R1", "R2", "R3", "R4"]);
const finiteStates = new Set(["passed", "failed", "not_checked"]);

function fail(message) { throw new Error(message); }
function isObject(value) { return Boolean(value) && typeof value === "object" && !Array.isArray(value); }
function hasText(value) { return typeof value === "string" && value.trim().length > 0; }

export function validateResetRecord(record) {
  if (!isObject(record)) fail("record must be an object");
  const allowed = new Set(["record_id", "source", "contract", "reset", "claim_boundary"]);
  for (const key of Object.keys(record)) if (!allowed.has(key)) fail("unexpected top-level field: " + key);
  if (!/^robosuite_lift_reset_[a-z0-9_]+$/.test(record.record_id ?? "")) fail("record_id must use the robosuite_lift_reset_ prefix");
  if (!isObject(record.source)) fail("source must be an object");
  for (const key of ["robosuite_ref", "mujoco_version", "python_version"]) if (!hasText(record.source[key])) fail("source." + key + " is required");
  if (!isObject(record.contract)) fail("contract must be an object");
  if (record.contract.environment !== "Lift") fail("contract.environment must be Lift");
  if (!Array.isArray(record.contract.robots) || record.contract.robots.length !== 1 || record.contract.robots[0] !== "Panda") fail("contract.robots must be [Panda]");
  if (!["none", "onscreen", "offscreen"].includes(record.contract.renderer)) fail("contract.renderer is invalid");
  if (typeof record.contract.use_camera_obs !== "boolean") fail("contract.use_camera_obs must be boolean");
  if (!isObject(record.reset)) fail("reset must be an object");
  if (typeof record.reset.attempted !== "boolean") fail("reset.attempted must be boolean");
  if (!outcomes.has(record.reset.outcome)) fail("reset.outcome is invalid");
  if (!Number.isInteger(record.reset.action_calls) || record.reset.action_calls !== 0) fail("reset.action_calls must equal 0");
  if (!Array.isArray(record.reset.observation_items)) fail("reset.observation_items must be an array");
  if (!hasText(record.claim_boundary) || !record.claim_boundary.includes("reset evidence only")) fail("claim_boundary must state reset evidence only");
  if (record.reset.outcome === "passed") {
    if (!record.reset.attempted) fail("passed reset must be attempted");
    if (record.reset.observation_items.length === 0) fail("passed reset requires observed items");
    for (const item of record.reset.observation_items) {
      if (!isObject(item)) fail("observation item must be an object");
      if (!hasText(item.key) || !hasText(item.dtype)) fail("observation item key and dtype are required");
      if (!Array.isArray(item.shape) || !item.shape.every(Number.isInteger)) fail("observation item shape must be integer dimensions");
      if (!finiteStates.has(item.finite_check)) fail("observation item finite_check is invalid");
    }
  } else {
    if (record.reset.observation_items.length !== 0) fail("blocked or failed reset cannot invent observation items");
    if (!phases.has(record.reset.stopped_at ?? "")) fail("blocked or failed reset needs stopped_at R0-R4");
    if (!hasText(record.reset.reason)) fail("blocked or failed reset needs a reason");
  }
  return { record_id: record.record_id, outcome: record.reset.outcome, action_calls: record.reset.action_calls, verdict: "VALID_RESET_EVIDENCE_RECORD" };
}

if (process.argv[1] && new URL(import.meta.url).pathname === process.argv[1]) {
  const file = process.argv[2];
  if (!file) { console.error("Usage: node validate-reset-record.mjs <record.json>"); process.exit(2); }
  try {
    const result = validateResetRecord(JSON.parse(readFileSync(file, "utf8")));
    console.log(result.verdict + " " + result.record_id + " / " + result.outcome + " / action_calls=" + result.action_calls);
  } catch (error) {
    console.error("INVALID_RESET_EVIDENCE_RECORD: " + error.message);
    process.exit(1);
  }
}
