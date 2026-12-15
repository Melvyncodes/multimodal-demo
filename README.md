# Pitch Tiles
A browser instrument that turns a visual pattern into a readable pitch sequence and synthesized sound. Select a tile to replace the note on that beat. Select it again for silence. Change the tempo and play the current eight beats. Restore motif reloads the starter pattern.

## Try it
With Python 3 run `python -m http.server 8000` in this directory and open http://localhost:8000/. With Node 20+ run `node --test`. The same static files serve from a Pages subpath.

## Implementation
score.mjs maps each row to a frequency, keeps rests in time and converts beats per minute to seconds. app.mjs builds keyboard-operable buttons and a text caption from the score. Play schedules short sine tones with smooth volume changes using the browser audio clock. Changes during playback apply on the next play. Data lives in tab memory. Five pitches, one note per beat, no recording, inference or cloud service.

## References
[Chrome Music Lab](https://github.com/googlecreativelab/chrome-music-lab) informed the visual pitch-by-time editor and immediate experimentation. The [Web Audio specification](https://webaudio.github.io/web-audio-api/) informed scheduled oscillator playback and gain envelopes. The motif, interface, implementation and text were created for this project.
