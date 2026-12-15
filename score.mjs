export const notes = [
  {name:"A4",hz:440}, {name:"G4",hz:392}, {name:"E4",hz:329.63},
  {name:"D4",hz:293.66}, {name:"C4",hz:261.63}
];
export const motif = [4,3,2,null,1,2,3,4];
export function setNote(score, step, row) {
  const next = score.slice();
  next[step] = score[step] === row ? null : row;
  return next;
}
export function arrange(score, bpm) {
  if (!Number.isFinite(bpm) || bpm <= 0) throw new Error("Tempo must be positive");
  const beat = 60 / bpm;
  return score.map((row,step) => ({
    label: row === null ? "rest" : notes[row].name,
    hz: row === null ? 0 : notes[row].hz,
    start: step * beat, duration: beat
  }));
}
