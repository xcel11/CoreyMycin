# Browser OCR dependencies

The browser loads these assets from the same site. The OCR worker processes images locally.

- Tesseract.js 7.0.0, browser and worker bundles from the npm `tesseract.js` package. Apache License 2.0. Bundle notices are included.
- Tesseract.js-core 7.0.0, generic LSTM core with embedded WebAssembly from the npm `tesseract.js-core` package. Apache License 2.0.
- English Tesseract model from `@tesseract.js-data/eng` 1.0.0, asset `4.0.0_best_int/eng.traineddata.gz`. The package declares MIT and the upstream Tesseract training data uses Apache License 2.0.
