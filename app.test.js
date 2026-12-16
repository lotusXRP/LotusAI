import test from "node:test";
import assert from "node:assert/strict";
import { createResponse } from "./app.js";

test("returns a ledger response for ledger prompts", () => {
  assert.match(createResponse("Summarize recent ledger activity"), /ledger/i);
});

test("returns a market response for XRP prompts", () => {
  assert.match(createResponse("What is the XRP market signal?"), /bullish/i);
});

test("returns a fallback for unrelated prompts", () => {
  assert.match(createResponse("hello"), /ready to analyze/i);
});
