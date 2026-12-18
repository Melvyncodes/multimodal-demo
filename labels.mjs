export function parseLabels(value) {
  const labels = String(value).split(/\r?\n/u).map(item => item.trim()).filter(Boolean);
  if (labels.length < 2 || labels.length > 6) throw new Error("Enter two to six labels.");
  if (labels.some(label => [...label].length > 64)) throw new Error("Keep each label to 64 characters or fewer.");
  if (new Set(labels.map(label => label.normalize("NFKC").toLowerCase())).size !== labels.length) {
    throw new Error("Use a different description on each line.");
  }
  return labels;
}
export function rankResults(raw, labels) {
  if (!Array.isArray(raw) || raw.length !== labels.length ||
      new Set(raw.map(row => row?.label)).size !== labels.length ||
      raw.some(row => !labels.includes(row?.label) || typeof row?.score !== "number" ||
        !Number.isFinite(row.score) || row.score < 0 || row.score > 1) ||
      Math.abs(raw.reduce((sum, row) => sum + row.score, 0) - 1) > .01) {
    throw new Error("The model didn’t return a usable comparison.");
  }
  return [...raw].sort((a, b) => b.score - a.score);
}
export function validateImage(file) {
  if (!file || !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size < 1 || file.size > 8 * 1024 * 1024) {
    throw new Error("Choose a PNG, JPEG, or WebP under 8 MiB.");
  }
}
