import test from "node:test";
import assert from "node:assert/strict";
import { motif, arrange, setNote } from "./score.mjs";
test("sample pitches include a silent fourth beat", () => {
  const events = arrange(motif,120);
  assert.deepEqual(events.map(e=>e.label),["C4","D4","E4","rest","G4","E4","D4","C4"]);
  assert.equal(events[3].hz,0);
});
test("toggle and replace preserve original pattern", () => {
  assert.equal(setNote(motif,0,4)[0],null);
  assert.equal(setNote(motif,0,0)[0],0);
  assert.equal(motif[0],4);
});
test("tempo scales time without changing pitch", () => {
  assert.equal(arrange(motif,120)[7].start,3.5);
  assert.equal(arrange(motif,60)[7].start,7);
  assert.equal(arrange([0],150)[0].hz,440);
});
test("invalid tempo is rejected", () => {
  for (const bpm of [0,-1,NaN,Infinity]) assert.throws(()=>arrange(motif,bpm));
});
