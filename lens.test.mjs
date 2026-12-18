import test from "node:test";
import assert from "node:assert/strict";
import { parseLabels, rankResults, validateImage } from "./labels.mjs";

test("canonicalize whitespace and reject duplicate descriptors", () => {
  assert.deepEqual(parseLabels(" a bike \n\n a car"), ["a bike", "a car"]);
  assert.throws(() => parseLabels("A bike\na bike"), /different/);
  assert.throws(() => parseLabels("A\nＡ"), /different/);
});
test("bound input size", () => {
  assert.throws(() => parseLabels("a"), /two to six/);
  assert.throws(() => parseLabels("a\nb\nc\nd\ne\nf\ng"), /two to six/);
  assert.throws(() => parseLabels("a\n" + "x".repeat(65)), /64/);
  assert.throws(() => validateImage({type:"image/svg+xml",size:20}), /PNG/);
  assert.throws(() => validateImage({type:"image/png",size:9*1024*1024}), /8/);
  assert.doesNotThrow(() => validateImage({type:"image/png",size:64}));
});
test("rank a valid comparison without mutating it", () => {
  const comparison = [{label:"car",score:.12},{label:"bike",score:.88}];
  assert.deepEqual(rankResults(comparison, ["bike","car"]).map(r=>r.label), ["bike","car"]);
  assert.equal(comparison[0].label,"car");
});
test("do not render fabricated or degenerate output", () => {
  assert.throws(() => rankResults(null, ["bike","car"]), /usable/);
  assert.throws(() => rankResults([{label:"bike",score:.3},{label:"bike",score:.7}], ["bike","car"]), /usable/);
  assert.throws(() => rankResults([{label:"bike",score:1},{label:"car",score:NaN}], ["bike","car"]), /usable/);
  assert.throws(() => rankResults([{label:"bike",score:.3},{label:"car",score:.3}], ["bike","car"]), /usable/);
});
