import { readFileSync } from "node:fs";
import { test } from "node:test";
import { equal, deepEqual, match } from "node:assert/strict";
const source = readFileSync(new URL("./lens.mjs", import.meta.url), "utf8");

function harness(source) {
  const nodes = new Map(), pending = new Map(), paints = [], revoked = [];
  let downloads = 0;
  const getElementById = id => {
    if (!nodes.has(id)) nodes.set(id, {
      children: [], value: "bike,car", src: "file:///demo/bicycle.svg",
      naturalWidth: 40, naturalHeight: 40, disabled: false, decode: async () => {},
      replaceChildren() { this.children = []; }, append(...args) { this.children.push(...args); },
    });
    return nodes.get(id);
  };
  class FakeImage {
    naturalWidth = 40;
    naturalHeight = 40;
    decode() { return new Promise((resolve, reject) => pending.set(this.src, {resolve, reject})); }
  }
  const document = {
    getElementById,
    createElement(kind) {
      if (kind === "canvas") return {getContext: () => ({fillRect() {}, drawImage(node) { paints.push(node.src); }})};
      return {append() {}, setAttribute() {}};
    },
  };
  const URLx = {createObjectURL: f => f.name, revokeObjectURL: u => revoked.push(u)};
  const moduleStub = () => {
    downloads++;
    return Promise.resolve({env:{backends:{onnx:{wasm:{}}}}, RawImage:{fromCanvas: c => c}, pipeline: async () => async () => []});
  };
  const body = source.replace(/^import [^\n]+\n/, "").replace('new URL("./bicycle.svg", import.meta.url).href', '"file:///demo/bicycle.svg"').replace("import(runtime)", "moduleStub()");
  new Function("document","Image","URL","parseLabels","rankResults","validateImage","moduleStub",body)
    (document,FakeImage,URLx,() => ["bike","car"],() => [],() => {},moduleStub);
  return {
    $:getElementById, pending, paints, revoked, downloads:() => downloads,
    select: name => getElementById("photo").onchange({target:{files:[{name}]}}),
    compare: () => getElementById("compare").onsubmit({preventDefault(){}}),
  };
}
test("waits for the selected image before inference", async () => {
  const h = harness(source);
  const read = h.select("new.png");
  equal(h.$("run").disabled, true);
  await h.compare();
  equal(h.downloads(), 0);
  deepEqual(h.paints, []);
  h.pending.get("new.png").resolve();
  await read;
  equal(h.$("run").disabled, false);
  await h.compare();
  deepEqual(h.paints, ["new.png"]);
  equal(h.downloads(), 1);
});
test("an older decode cannot clear the guard for a newer selection", async () => {
  const h = harness(source);
  const old = h.select("old.png");
  const next = h.select("next.png");
  h.pending.get("old.png").resolve(); await old;
  equal(h.$("run").disabled, true);
  await h.compare();
  equal(h.downloads(), 0);
  h.pending.get("next.png").resolve(); await next;
  await h.compare();
  deepEqual(h.paints, ["next.png"]);
});
test("restoring the sample invalidates a pending decode", async () => {
  const h = harness(source);
  const read = h.select("stale.png");
  h.$("sample").onclick();
  h.pending.get("stale.png").resolve(); await read;
  equal(h.$("run").disabled, false);
  deepEqual(h.revoked, ["stale.png"]);
  await h.compare();
  deepEqual(h.paints, ["file:///demo/bicycle.svg"]);
});
test("decode failure releases Compare and states that the previous picture remains", async () => {
  const h = harness(source);
  const read = h.select("broken.png");
  h.pending.get("broken.png").reject(new Error("Unreadable file")); await read;
  equal(h.$("run").disabled, false);
  equal(h.downloads(), 0);
  match(h.$("status").textContent, /previous picture is still shown/);
});
