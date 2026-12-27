# Models and engine for the automatic car body detection

Everything here runs in the Customer's browser. These files are data and library code from other projects,
copied unchanged except where noted. All licenses allow commercial use.

| File | What it is | License | Source and exact version |
| --- | --- | --- | --- |
| `ort.wasm.min.mjs`, `ort-wasm-simd-threaded.mjs`, `ort-wasm-simd-threaded.wasm` | ONNX Runtime Web 1.31.1, the engine that runs the models | MIT | npm `onnxruntime-web@1.31.1`, `dist/` (https://registry.npmjs.org/onnxruntime-web/-/onnxruntime-web-1.31.1.tgz) |
| `car-detector.onnx` | RF-DETR Seg Nano: finds the car and its outline (`onnx/model_q8.onnx`) | Apache-2.0 | https://huggingface.co/Younicorn/rf-detr-seg-nano-ONNX at `ca884e906b9efdcad02547547202cdad3dd50af7`; weights from https://huggingface.co/Roboflow/rf-detr-seg-nano and https://github.com/roboflow/rf-detr |
| `sam-encoder.onnx`, `sam-decoder.onnx` | SlimSAM 77: cuts the car into parts (`vision_encoder_quantized.onnx`, `prompt_encoder_mask_decoder_quantized.onnx`) | Apache-2.0 | https://huggingface.co/Xenova/slimsam-77-uniform at `5850ab45f587c112167512ffef949107115e26a0`; weights from https://huggingface.co/Zigeng/SlimSAM-uniform-77 (from Meta's Segment Anything, Apache-2.0) |
| `clip-vision.onnx` | TinyCLIP ViT-8M/16: describes each part. **Changed:** only the image half of `onnx/model_quantized.onnx` is kept, the text half was cut out of the graph | MIT | https://huggingface.co/onnx-community/TinyCLIP-ViT-8M-16-Text-3M-YFCC15M-ONNX at `9463a9c508a344c837ffefe9d724f3827bf2dc79`; weights from https://huggingface.co/wkcn/TinyCLIP-ViT-8M-16-Text-3M-YFCC15M (https://github.com/microsoft/Cream) |
| `classifier.json` | Our own small classifier: painted part or not. Trained on parts of free Pexels car photos | Ours | made for this project |

## SHA-256

```
c21d9c326d453a4a61398270c804d5979e118540597cb0c07f7b3d64e6098234  ort.wasm.min.mjs
30ed0b5cd1182ede931fea448afb567d4dc705ec957af09f108a2be5f770dac3  ort-wasm-simd-threaded.mjs
4b884c203b0fa48d057be3332c65513ff85aa3c5bddd6946acc0fab7ecda001d  ort-wasm-simd-threaded.wasm
8b23cb0a927f369a266bb44aa3c0c1dbbeee2f3e8151493e0c4d7b44af10b724  car-detector.onnx
cce23c7b2e5d4f330932738fb67ba518e04b0d99ccdd1cccd22a7da4e01f2971  sam-encoder.onnx
cb90b279f549d2cab7fd6e20c38522438c65d84bdcca3d2a764cff7d857fdce2  sam-decoder.onnx
93c5fbbc2b8dadc186f621c9a52b0271c54d38fd882e261b7f156cbed06967d8  clip-vision.onnx
```
