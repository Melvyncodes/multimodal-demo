import { parseLabels, rankResults, validateImage } from "./labels.mjs";

const $ = id => document.getElementById(id);
const status = $("status");
const results = $("result");
const preview = $("preview");
const sample = new URL("./bicycle.svg", import.meta.url).href;
const runtime = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1";
const modelId = "Xenova/clip-vit-base-patch32";
const revision = "6b7c523703ae26e39be4b03774966f8571c7f523";
let task; let objectURL; let fileName; let running = false; let loadId = 0; let pendingReadId = 0;

function useSample() {
  if (objectURL) URL.revokeObjectURL(objectURL);
  objectURL = null;
  fileName = null;
  preview.src = sample;
  preview.alt = "Sample: an illustration of a bicycle";
  $("detail").textContent = "Bundled bicycle illustration";
  results.replaceChildren();
}
$("sample").onclick = () => {
  loadId += 1;
  pendingReadId = 0;
  $("run").disabled = false;
  $("photo").value = "";
  useSample();
  status.textContent = "Sample restored. Choose Compare labels.";
};
$("photo").onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  const id = ++loadId;
  pendingReadId = id;
  $("run").disabled = true;
  results.replaceChildren();
  status.textContent = "Reading your selected image…";
  let candidate;
  try {
    validateImage(file);
    candidate = URL.createObjectURL(file);
    const image = new Image();
    image.src = candidate;
    await image.decode();
    if (id !== loadId) return;
    if (image.naturalWidth * image.naturalHeight > 24000000) throw new Error("Choose a smaller image (24 megapixels maximum).");
    if (objectURL) URL.revokeObjectURL(objectURL);
    objectURL = candidate;
    candidate = null;
    fileName = file.name;
    preview.src = objectURL;
    preview.alt = "Selected image";
    $("detail").textContent = fileName;
    results.replaceChildren();
    status.textContent = "Image ready. Choose Compare labels.";
  } catch (error) {
    if (id === loadId) {
      $("photo").value = "";
      status.textContent = (error?.message || "Could not read that image.") + " The previous picture is still shown.";
    }
  } finally {
    if (candidate) URL.revokeObjectURL(candidate);
    if (pendingReadId === id) {
      pendingReadId = 0;
      $("run").disabled = false;
    }
  }
};
$("labels").oninput = () => {
  if (results.children.length > 0) {
    results.replaceChildren();
    status.textContent = "Labels updated. Compare them to refresh the results.";
  }
};
function startModel() {
  if (task) return task;
  task = import(runtime).then(async ({ pipeline, RawImage, env }) => {
    env.allowLocalModels = false;
    env.backends.onnx.wasm.numThreads = 1;
    const classify = await pipeline("zero-shot-image-classification", modelId, {
      revision, device: "wasm", dtype: "q8",
      progress_callback: progress => {
        if (progress.status === "progress" && progress.file?.endsWith(".onnx")) {
          status.textContent = "Downloading " + (progress.file.includes("vision") ? "the image encoder" : "the text encoder") +
            ": " + Math.round(progress.progress) + "%. Keep this tab open.";
        }
      },
    });
    return { classify, RawImage };
  }).catch(error => { task = undefined; throw error; });
  return task;
}
function render(rows) {
  for (const row of rows) {
    const li = document.createElement("li");
    const title = document.createElement("strong");
    title.textContent = row.label + " · " + (row.score * 100).toFixed(1) + "%";
    const meter = document.createElement("meter");
    meter.min = 0;
    meter.max = 1;
    meter.value = row.score;
    meter.setAttribute("aria-label", row.label + " relative match");
    li.append(title, meter);
    results.append(li);
  }
}
$("compare").onsubmit = async event => {
  event.preventDefault();
  if (running) return;
  if (pendingReadId) {
    status.textContent = "Reading your selected image…";
    return;
  }
  let labels;
  try { labels = parseLabels($("labels").value); }
  catch (error) { status.textContent = error.message; return; }
  running = true;
  results.replaceChildren();
  const controls = [$("photo"), $("sample"), $("labels"), $("run")];
  controls.forEach(node => { node.disabled = true; });
  try {
    status.textContent = task ? "Preparing comparison…" : "Loading CLIP and its weights. This may take a while.";
    await preview.decode();
    const { classify, RawImage } = await startModel();
    const scale = Math.min(1, 512 / Math.max(preview.naturalWidth, preview.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(preview.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(preview.naturalHeight * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Image canvas unavailable");
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(preview, 0, 0, canvas.width, canvas.height);
    status.textContent = "Comparing image and text on this device…";
    const image = RawImage.fromCanvas(canvas);
    const rows = rankResults(await classify(image, labels), labels);
    render(rows);
    status.textContent = "Compared " + labels.length + " labels for " + (fileName || "the bundled sample") +
      ". Scores are relative to this label set.";
  } catch (error) {
    status.textContent = "Could not complete local inference. Retry with a supported browser, network access to the model files, and enough memory.";
    console.error("Local comparison failed", error);
  } finally {
    controls.forEach(node => { node.disabled = false; });
    running = false;
  }
};
