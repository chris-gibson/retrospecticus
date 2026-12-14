import { expect, test } from "bun:test";
import { BOOKKEEPING_MAX_STRING, looksLikeBookkeeping } from "../src/drift/bookkeeping-hint.ts";
import { scrubSample } from "../src/drift/scrub-sample.ts";

const sample = (json: unknown) => JSON.stringify(scrubSample(json));

test("a record of IDs, names and flags looks like bookkeeping", () => {
  const record = {
    type: "data-flow-records",
    v: 1,
    sessionId: "7b1ef325-c294-4366-a6c8-597f8ccd2120",
    records: [
      { response_id: "msg_011Ci1rPDB5nNRJ1aBsZ1Z9p", listed: true },
      { tool_name: "Bash", tool_use_id: "toolu_01A2B3C4D5E6F7G8H9", web: false },
      { mcp_tool_name: "search_memory", server: "retrospecticus", tool_name: "mcp__retrospecticus__search_memory", tool_use_id: "toolu_02" },
    ],
  };
  expect(looksLikeBookkeeping(sample(record))).toBe(true);
});

test("a field named like conversation text rules it out, however short", () => {
  expect(looksLikeBookkeeping(sample({ type: "hologram", body: "b1" }))).toBe(false);
  expect(looksLikeBookkeeping(sample({ type: "note", nested: [{ Content: "" }] }))).toBe(false);
});

test("a string long enough to be prose rules it out", () => {
  expect(looksLikeBookkeeping(sample({ type: "x", id: "a".repeat(BOOKKEEPING_MAX_STRING) }))).toBe(true);
  expect(looksLikeBookkeeping(sample({ type: "x", note: "a".repeat(BOOKKEEPING_MAX_STRING + 1) }))).toBe(false);
});

test("no sample, an unreadable one or a bare value gives no hint", () => {
  expect(looksLikeBookkeeping(null)).toBe(false);
  expect(looksLikeBookkeeping("{not json")).toBe(false);
  expect(looksLikeBookkeeping('"<str:3>"')).toBe(false);
});
