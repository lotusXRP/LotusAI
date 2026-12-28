import test from "node:test";
import assert from "node:assert/strict";
import { createResponse, evaluatePaperScenario } from "./app.js";

test("returns a ledger response for ledger prompts", () => {
  assert.match(createResponse("Summarize recent ledger activity"), /ledger/i);
});

test("returns a market response for XRP prompts", () => {
  assert.match(createResponse("What is the XRP market signal?"), /not live market signals/i);
});

test("returns a fallback for unrelated prompts", () => {
  assert.match(createResponse("hello"), /ready to analyze/i);
});

test("sizes a paper position from risk budget and approves a compliant setup", () => {
  const result = evaluatePaperScenario({
    asset: "XRP",
    entry: 2.42,
    stop: 2.3,
    target: 2.66,
    capital: 10000,
    riskPercent: 0.5,
  });

  assert.equal(result.riskBudget, 50);
  assert.ok(Math.abs(result.quantity - 50 / 0.12) < 1e-10);
  assert.equal(result.approved, true);
});

test("blocks a paper setup that fails reward-to-risk or exposure limits", () => {
  const lowReward = evaluatePaperScenario({
    asset: "XRP", entry: 2.42, stop: 2.3, target: 2.5, capital: 10000, riskPercent: 0.5,
  });
  const highExposure = evaluatePaperScenario({
    asset: "XRP", entry: 2.42, stop: 2.415, target: 2.5, capital: 10000, riskPercent: 2,
  });

  assert.equal(lowReward.checks.rewardRisk, false);
  assert.equal(lowReward.approved, false);
  assert.equal(highExposure.checks.exposure, false);
  assert.equal(highExposure.approved, false);
});

test("rejects invalid long scenarios and risk above the hard limit", () => {
  assert.throws(
    () => evaluatePaperScenario({
      asset: "XRP", entry: 2.3, stop: 2.4, target: 2.5, capital: 10000, riskPercent: 1,
    }),
    /stop < entry < target/,
  );
  assert.throws(
    () => evaluatePaperScenario({
      asset: "XRP", entry: 2.42, stop: 2.3, target: 2.66, capital: 10000, riskPercent: 2.1,
    }),
    /2% demo limit/,
  );
});
