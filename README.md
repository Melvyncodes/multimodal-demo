# Pitch Tiles
A browser instrument that turns a visual pattern into a readable pitch sequence and synthesized sound. Select a tile to replace the note on that beat. Select it again for silence. Change the tempo and play the current eight beats. Restore motif reloads the starter pattern.

## Try it
With Python 3 run `python -m http.server 8000` in this directory and open http://localhost:8000/. With Node 20+ run `node --test`. The same static files serve from a Pages subpath.

## Implementation
score.mjs maps each row to a frequency, keeps rests in time and converts beats per minute to seconds. app.mjs builds keyboard-operable buttons and a text caption from the score. Play schedules short sine tones with smooth volume changes using the browser audio clock. Changes during playback apply on the next play. Data lives in tab memory. Five pitches, one note per beat, no recording, inference or cloud service.

## References
[Chrome Music Lab](https://github.com/googlecreativelab/chrome-music-lab) informed the visual pitch-by-time editor and immediate experimentation. The [Web Audio specification](https://webaudio.github.io/web-audio-api/) informed scheduled oscillator playback and gain envelopes. The motif, interface, implementation and text were created for this project.

## Visual references

[Draw.Audio](https://draw.audio/) uses DM Sans and JetBrains Mono. Its published theme defines a charcoal canvas (`#1c1c1c`) and a bright blue accent (`#3cabff`). Pitch Tiles uses those two colors and typefaces, with the blue reserved for playable notes and the main playback button. The grid surfaces and borders use lighter neutrals so empty tiles are still visible. The fonts are served locally under their SIL Open Font Licenses in `fonts/`.

[Groovie by Maxime Chevalier-Boisvert](https://maximecb.github.io/groovie/) uses a dark step grid and separates tempo and playback controls from pattern editing. Pitch Tiles adapts that grouping to its smaller eight-beat melody and gives each four-beat group a visible starting column. The [Ableton Learning Music beat lesson](https://learningmusic.ableton.com/make-beats/make-beats.html) reinforced the direct interaction of adding and clearing notes by pressing cells.
