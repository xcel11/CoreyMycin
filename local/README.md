# Run CoreyMycin locally

1. Extract the entire ZIP. Keep the `index.html`, `ocr`, and `local` items together.
2. On Windows, double-click `local/Start-CoreyMycin.cmd`. The launcher requires Python 3 to already be installed. On macOS or Linux, run `python3 local/serve.py` from the extracted folder.
3. Open `http://127.0.0.1:8765/` in Chrome or Edge. The site and its OCR files are served from your own computer. You can disconnect from the internet to check the local app with a mock chart.
4. Click **Capture Screenshot**, choose just the MEDITECH tab or window, and click **Share** in the browser picker. Review the extracted measurements against the active chart before applying.
5. For the next patient, switch charts in that same MEDITECH tab or window and click **Capture Screenshot** again. CoreyMycin reads a single frame on each click. Chrome’s sharing indicator stays on between captures.
6. Click **Stop Sharing** to disconnect the source. Closing or reloading the CoreyMycin tab also ends sharing. Stop the local server with Ctrl+C when you are done.

The browser can still block screen capture through its managed settings. If that happens, paste a cropped screenshot or use **Choose Image**. The local app has separate browser settings from the GitHub Pages copy.
