# Label Lens

A multimodal browser app for exploring how CLIP ranks your text descriptions against an image. This is pretrained model inference, not a fixed-label classifier or a human-authored lookup table.

## Try it

Open the [live demo](https://melvyncodes.github.io/multimodal-demo/lens.html). Compare the bundled bicycle image to its three sample descriptions, then change a label or choose a PNG, JPEG, or WebP from your device. The first run needs about 154 MB of model weights, plus a small client runtime. A supported browser, internet access for the model download, and available RAM are required. Use Wi-Fi if data is limited.

To serve it locally:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Visit http://127.0.0.1:8000/lens.html. No inference account, server, or key is needed. Your image and labels are read into your browser, not submitted to an inference service. Library and model downloads still contact jsDelivr and Hugging Face; the runtime may cache model files locally.

## Implementation and limits

- [Transformers.js](https://huggingface.co/docs/transformers.js/api/pipelines#zeroshotimageclassificationpipeline) loads the quantized [CLIP model conversion](https://huggingface.co/Xenova/clip-vit-base-patch32) on WASM. Both the library version and model revision are pinned. [OpenAI's model card](https://huggingface.co/openai/clip-vit-base-patch32) describes intended use and biases.
- The app checks the input, scales the image for inference, validates the output, and renders scores as both text and meters.
- Scores rank your candidate labels; neither the top label nor the percentage is a calibrated or exhaustive answer. Different phrasing can change the results. Use for non-sensitive exploratory work only.
- The original [Pitch Tiles](https://melvyncodes.github.io/multimodal-demo/) remains as a separate visual-to-audio browser instrument, not model inference.

## Tests

`node --test` checks input and output validation and the original sequencer. For a live model smoke test, open the site and choose **Compare labels**. The app should render all three sample scores; the exact ranking is model-derived, not guaranteed. A network or hardware failure must produce an error, not guessed scores.

See [the original Pitch Tiles notes](./docs/pitch-tiles.md) for sequencer design and implementation.
