import { notes, motif, setNote, arrange } from "./score.mjs";
const board = document.querySelector("#board");
const tempo = document.querySelector("#tempo");
const play = document.querySelector("#play");
const status = document.querySelector("#status");
let score = motif.slice();
let audio;
function render() {
  for (const tile of board.querySelectorAll("button")) {
    const active = score[Number(tile.dataset.step)] === Number(tile.dataset.row);
    tile.setAttribute("aria-pressed", String(active));
    tile.textContent = active ? "●" : "";
  }
  const sequence = arrange(score, Number(tempo.value));
  document.querySelector("#caption").textContent = sequence.map(event => event.label).join(" · ");
}
function label(text) {
  const cell = document.createElement("span");
  cell.textContent = text;
  board.append(cell);
}
label("");
motif.forEach((_,step) => label(String(step + 1)));
notes.forEach((note,row) => {
  label(note.name);
  motif.forEach((_,step) => {
    const tile = document.createElement("button");
    tile.dataset.row = row;
    tile.dataset.step = step;
    tile.setAttribute("aria-label", note.name + ", beat " + (step+1));
    tile.onclick = () => { score = setNote(score,step,row); render(); };
    board.append(tile);
  });
});
document.querySelector("#restore").onclick = () => { score = motif.slice(); render(); };
play.onclick = async () => {
  play.disabled = true;
  try {
    audio ??= new AudioContext();
    await audio.resume();
    const sequence = arrange(score, Number(tempo.value));
    const origin = audio.currentTime + 0.05;
    for (const event of sequence) {
      if (!event.hz) continue;
      const tone = audio.createOscillator();
      const volume = audio.createGain();
      const start = origin + event.start;
      const end = start + event.duration * .85;
      tone.frequency.value = event.hz;
      volume.gain.setValueAtTime(0,start);
      volume.gain.linearRampToValueAtTime(.12,start+.015);
      volume.gain.exponentialRampToValueAtTime(.001,end);
      tone.connect(volume).connect(audio.destination);
      tone.onended = () => { tone.disconnect(); volume.disconnect(); };
      tone.start(start);
      tone.stop(end);
    }
    status.textContent = "Playing eight beats. Edits apply to the next playback.";
    setTimeout(() => { play.disabled = false; status.textContent = "Playback finished."; },
      50 + sequence.length * sequence[0].duration * 1000);
  } catch {
    status.textContent = "Audio unavailable. Read your melody below the grid.";
    play.disabled = false;
  }
};
render();

board.addEventListener('keydown',event=>{
 const cell=event.target.closest('button[data-step]');
 if(!cell||event.ctrlKey||event.metaKey||event.altKey)return;
 let row=Number(cell.dataset.row),step=Number(cell.dataset.step);
 switch(event.key){
  case 'ArrowLeft': step--;break;
  case 'ArrowRight': step++;break;
  case 'ArrowUp': row--;break;
  case 'ArrowDown': row++;break;
  case 'Home': step=0;break;
  case 'End': step=motif.length-1;break;
  default:return;
 }
 event.preventDefault();
 board.querySelector('button[data-step="'+step+'"][data-row="'+row+'"]')?.focus();
});
