'use strict';

const patientScreenshotAssets = new URL('vendor/', document.currentScript.src);

function screenshotResultValue(field, value, unit, collected) {
  const number = Number(value);
  if (field === 'height') {
    const inches = unit === 'cm' ? number / 2.54 : number;
    if (inches >= 36 && inches <= 96) return { value, unit };
  } else if (field === 'weight') {
    const kg = unit === 'kg' ? number : number / 2.2046;
    if (kg >= 1 && kg <= 500) return { value, unit };
  } else if (field === 'scr' && number > 0 && number <= 30) {
    return { value, unit: 'mg/dL', collected };
  }
}

function screenshotVisualRows(tsv) {
  // Use word geometry to keep lab values and dates on the same visual row as their labels.
  const words = (tsv || '').split('\n').flatMap(line => {
    const [level, , , , , , left, top, , height, , text] = line.split('\t');
    return level === '5' && text?.trim()
      ? [{ left: Number(left), center: Number(top) + Number(height) / 2, height: Number(height), text }]
      : [];
  }).sort((a, b) => a.center - b.center);
  const rows = [];
  for (const word of words) {
    const last = rows.at(-1);
    if (last && word.center - last[0].center <= Math.max(3, Math.min(word.height, last[0].height) * 0.4)) {
      last.push(word);
    } else {
      rows.push([word]);
    }
  }
  return rows.map(row => row.sort((a, b) => a.left - b.left).map(word => word.text).join(' '));
}

function uniqueScreenshotMatch(matches, key) {
  if (!matches.length || matches.some(match => !match)) return null;
  const [first] = matches;
  return matches.every(match => key(match) === key(first)) ? first : null;
}

function parseMeditechScreenshot(rows) {
  const viewIndex = rows.findIndex(row => /\bpatient\s+view\b/i.test(row));
  const widgetIndex = rows.findIndex(row => /\bmy\s+widget\b/i.test(row));
  if (viewIndex < 0 && widgetIndex < 0) return null;

  const header = viewIndex >= 0 ? rows.slice(Math.max(0, viewIndex - 8), viewIndex) : rows.slice(0, widgetIndex);
  const result = {};
  const heightMatches = [];
  const weightMatches = [];
  const sexMatches = [];
  for (const row of header) {
    const metricHeight = viewIndex >= 0
      ? row.match(/\b\d\s*(?:ft|')\s*\d{1,2}\s*(?:in|")\s+(\d{2,3}(?:\.\d+)?)\s*cm\b/i)
      : row.match(/^(\d(?:\.\d+)?)\s*m\s+BSA\b/i);
    if (metricHeight) {
      const [ , value ] = metricHeight;
      heightMatches.push(viewIndex >= 0 ? value : String(Number((Number(value) * 100).toFixed(6))));
    }
    const metricWeight = viewIndex >= 0
      ? row.match(/\b\d+(?:\.\d+)?\s*[lI1]bs?\s*(?:\d+(?:\.\d+)?\s*[o0]z)?\s+(\d+(?:\.\d+)?)\s*kg\s+BMI\b/i)
      : row.match(/^(\d+(?:\.\d+)?)\s*kg\s+BMI\b/i);
    if (metricWeight) weightMatches.push(metricWeight[1]);
    const sex = viewIndex >= 0
      ? row.match(/^(?:[ⓘ©()]|i\b|0\b|@\s*)?\s*\d{1,3}\s*,?\s+([MF])\b/i)
      : row.match(/\b\d{1,3}\s*[, .]\s*([MF])\s*[-–]\s*\d{1,2}\/\d{1,2}\/\d{4}\b/i);
    if (sex) sexMatches.push(sex[1].toLowerCase());
  }
  if (viewIndex >= 0) {
    for (const row of rows.slice(viewIndex + 1)) {
      const measured = row.match(/^(?:wt|weight)\s*:\s*(\d+(?:\.\d+)?)\s*kg\b/i);
      if (measured) weightMatches.push(measured[1]);
    }
  }

  const height = uniqueScreenshotMatch(heightMatches, Number);
  const weight = uniqueScreenshotMatch(weightMatches, Number);
  const sex = uniqueScreenshotMatch(sexMatches, value => value);
  if (height) result.height = screenshotResultValue('height', height, 'cm');
  if (weight) result.weight = screenshotResultValue('weight', weight, 'kg');
  if (sex) result.gender = { value: sex === 'm' ? 'male' : 'female' };

  const labRows = rows.slice(viewIndex >= 0 ? viewIndex + 1 : widgetIndex + 1)
    .filter(row => /^(?:scr|(?:serum\s+)?creatinine)\b(?=\s*(?::|\(|\d|$))/i.test(row));
  const labs = labRows.map(row => (row.match(/mg\s*\/\s*d[lI]\b/gi) || []).length === 1 && row.match(/^(?:scr|(?:serum\s+)?creatinine)\s*:?\s*(?:\(\d+(?:\.\d+)?\s*[-–]\s*\d+(?:\.\d+)?\)\s*)?(\d+(?:\.\d+)?)\s*mg\s*\/\s*d[lI]\b(?:\s+(\d{1,2}\/\d{1,2}\/\d{2,4}\b|today\b)(?:\s+(\d{1,2}:\d{2}\b))?)?(?=\s|$)/i));
  const scr = uniqueScreenshotMatch(labs, match => JSON.stringify([Number(match[1]), match[2]?.toLowerCase(), match[3]]));
  if (scr) result.scr = screenshotResultValue('scr', scr[1], 'mg/dL', [scr[2], scr[3]].filter(Boolean).join(' '));
  return Object.fromEntries(Object.entries(result).filter(([, value]) => value));
}

async function preparePatientScreenshot(image) {
  const bitmap = await createImageBitmap(image);
  try {
    // The MEDITECH panels use small type. Enlarge before recognition, bounding the overall image size.
    const scale = Math.min(2, 3400 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d');
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.imageSmoothingQuality = 'high';
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const frame = context.getImageData(0, 0, canvas.width, canvas.height);
    for (let index = 0; index < frame.data.length; index += 4) {
      const gray = frame.data[index] * 0.21 + frame.data[index + 1] * 0.72 + frame.data[index + 2] * 0.07;
      const contrast = (gray - 72) * (255 / 105);
      frame.data[index] = frame.data[index + 1] = frame.data[index + 2] = contrast;
    }
    context.putImageData(frame, 0, 0);
    return canvas;
  } finally {
    bitmap.close();
  }
}

function parsePatientScreenshot(text, tsv) {
  const visualRows = screenshotVisualRows(tsv);
  const meditech = parseMeditechScreenshot(visualRows.length ? visualRows : text.split('\n').map(line => line.trim()));
  if (meditech) return meditech;

  const fields = {
    height: /^(?:height|ht)\s*[:=]?\s*(\d+(?:\.\d+)?)\s*(cm|inches|inch|in)\.?$/i,
    weight: /^(?:(?:actual |body )?weight|wt)\s*[:=]?\s*(\d+(?:\.\d+)?)\s*(kg|[lI]bs?)\.?$/i,
    scr: /^(?:serum creatinine|creatinine|s\.?\s*cr)\s*[:=]?\s*(\d+(?:\.\d+)?)\s*(mg\s*\/\s*d[lL])(?:\s+(?:collected|collection date)\s*:\s*((?:\d{4}-\d{2}-\d{2}|\d{1,2}\/\d{1,2}\/\d{2,4})(?:\s+\d{1,2}:\d{2}(?:\s*[AP]M)?)?))?$/i,
    gender: /^(?:(?:administrative |biological )?sex|sex at birth|gender)\s*[:=]?\s*(male|female|m|f)$/i
  };
  const labels = {
    height: /^(?:height|ht)\b/i,
    weight: /^(?:(?:actual |body )?weight|wt)\b/i,
    scr: /^(?:serum creatinine|creatinine|s\.?\s*cr)\b/i,
    gender: /^(?:(?:administrative |biological )?sex|sex at birth|gender)\b/i
  };
  const rows = (visualRows.length ? visualRows.join('\n') : text).split(/[\n|]/).map(line => line.trim());
  const result = {};
  for (const field of Object.keys(fields)) {
    const lines = rows.filter(row => labels[field].test(row));
    if (!lines.length) continue;
    const candidates = lines.map(row => row.match(fields[field]));
    if (candidates.some(match => !match)) continue;
    const [first] = candidates;
    if (candidates.some(match => match[0].toLowerCase() !== first[0].toLowerCase())) continue;
    const [, value, rawUnit, collected] = first;
    if (field === 'gender') {
      result.gender = { value: /^m/i.test(value) ? 'male' : 'female' };
    } else {
      let unit = rawUnit.toLowerCase();
      if (field === 'height' && unit !== 'cm') unit = 'inch';
      if (field === 'weight' && unit !== 'kg') unit = 'lbs';
      const item = screenshotResultValue(field, value, unit, collected);
      if (item) result[field] = item;
    }
  }
  return result;
}

const screenshotDialog = document.getElementById('patient-screenshot-dialog');
const screenshotFile = document.getElementById('patient-screenshot-file');
const screenshotChoose = document.getElementById('patient-screenshot-choose');
const screenshotCapture = document.getElementById('patient-screenshot-capture');
const screenshotStatus = document.getElementById('patient-screenshot-status');
const screenshotReview = document.getElementById('patient-screenshot-review');
const screenshotValues = document.getElementById('patient-screenshot-values');
const screenshotApply = document.getElementById('patient-screenshot-apply');
const screenshotStops = document.querySelectorAll('[data-screenshot-stop]');
let screenshotShare = null;
let screenshotJob = null;
let screenshotCaptureJob = null;
let screenshotResult = {};
let screenshotEngine;

function openPatientScreenshotImport() {
  screenshotStatus.textContent = '';
  screenshotDialog.showModal();
  capturePatientScreenshot();
}

function resetScreenshotReview() {
  screenshotReview.hidden = true;
  screenshotApply.disabled = true;
  screenshotValues.replaceChildren();
  screenshotResult = {};
}

function setScreenshotBusy(busy) {
  screenshotChoose.disabled = busy;
  screenshotCapture.disabled = busy;
}

function stopScreenshotShare() {
  const share = screenshotShare;
  screenshotShare = null;
  share?.stream.getTracks().forEach(track => track.stop());
  if (share) share.video.srcObject = null;
  screenshotStops.forEach(button => { button.hidden = true; });
}

for (const button of screenshotStops) {
  button.addEventListener('click', () => {
    stopScreenshotShare();
    screenshotStatus.textContent = 'Sharing stopped. Capture again to choose a source.';
  });
}
window.addEventListener('pagehide', stopScreenshotShare);

async function capturePatientScreenshot() {
  if (!screenshotDialog.open || screenshotJob || screenshotCaptureJob) return;
  resetScreenshotReview();
  if (!navigator.mediaDevices?.getDisplayMedia) {
    screenshotStatus.textContent = 'Screen capture is unavailable in this browser. Paste a screenshot or choose an image.';
    screenshotChoose.focus();
    return;
  }
  if (screenshotShare?.stream.getVideoTracks()[0]?.readyState === 'ended') stopScreenshotShare();

  const job = {};
  screenshotCaptureJob = job;
  setScreenshotBusy(true);
  const video = screenshotShare?.video ?? document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  let stream, timeout, image;
  try {
    if (!screenshotShare) {
      screenshotStatus.textContent = 'Choose a tab, window, or screen in the browser picker.';
      stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: false,
        selfBrowserSurface: 'exclude',
        surfaceSwitching: 'exclude'
      });
      if (screenshotCaptureJob !== job) return;
      job.stream = stream;
      video.srcObject = stream;
      await Promise.race([
        video.play(),
        new Promise((_, reject) => {
          job.cancel = reject;
          timeout = setTimeout(() => reject(new Error('Capture timed out')), 5000);
        })
      ]);
    }
    if (screenshotCaptureJob !== job) return;
    const track = (stream ?? screenshotShare?.stream)?.getVideoTracks()[0];
    if (track?.readyState !== 'live' || track.muted || !video.videoWidth || !video.videoHeight) {
      throw new Error('No video frame');
    }
    screenshotStatus.textContent = 'Capturing a screenshot…';
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);
    image = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    if (screenshotCaptureJob !== job) return;
    if (!image) throw new Error('No screenshot image');

    if (stream && track.readyState === 'live') {
      const share = { stream, video };
      screenshotShare = share;
      stream = null;
      screenshotStops.forEach(button => { button.hidden = false; });
      track.addEventListener('ended', () => {
        if (screenshotShare === share) stopScreenshotShare();
      }, { once: true });
    }
  } catch (error) {
    if (screenshotCaptureJob === job) {
      screenshotStatus.textContent = error.name === 'NotAllowedError'
        ? 'Capture canceled or blocked. Capture again, paste a screenshot, or choose an image.'
        : 'Could not capture the selected source. Check that its window is open and try again.';
    }
  } finally {
    clearTimeout(timeout);
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      video.srcObject = null;
    }
    if (screenshotCaptureJob === job) {
      screenshotCaptureJob = null;
      setScreenshotBusy(false);
    }
  }
  if (image && screenshotDialog.open) readPatientScreenshot(image);
}

function showScreenshotReview(result) {
  screenshotResult = result;
  screenshotValues.replaceChildren();
  const fieldLabels = { height: 'Height', weight: 'Weight', scr: 'SCr', gender: 'Sex / gender' };
  for (const [field, title] of Object.entries(fieldLabels)) {
    const item = result[field];
    const row = document.createElement('label');
    row.style.cssText = 'display:flex;align-items:center;gap:6px';
    const toggle = document.createElement('input');
    toggle.type = 'checkbox';
    toggle.value = field;
    toggle.checked = !!item;
    toggle.disabled = !item;
    const value = item ? [item.value, item.unit].filter(Boolean).join(' ') : 'Enter manually';
    const collected = item?.collected ? ` (collected ${item.collected})` : '';
    row.append(toggle, `${title} \u2014 ${value}${collected}`);
    screenshotValues.append(row);
  }
  screenshotReview.hidden = false;
  screenshotApply.disabled = !Object.keys(result).length;
}

function loadScreenshotEngine() {
  screenshotEngine ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = new URL('tesseract.min.js', patientScreenshotAssets);
    script.onload = () => resolve(window.Tesseract);
    script.onerror = () => {
      script.remove();
      screenshotEngine = undefined;
      reject(new Error('OCR engine did not load'));
    };
    document.head.append(script);
  });
  return screenshotEngine;
}

async function readPatientScreenshot(image) {
  if (!screenshotDialog.open || screenshotJob || screenshotCaptureJob) return;
  resetScreenshotReview();
  if (!/^image\/(?:png|jpeg|webp|bmp)$/.test(image.type) || image.size > 20 * 1024 * 1024) {
    screenshotStatus.textContent = 'Choose a PNG, JPEG, WebP, or BMP image up to 20 MB.';
    return;
  }

  const job = { worker: null };
  screenshotJob = job;
  setScreenshotBusy(true);
  screenshotStatus.textContent = 'Reading screenshot\u2026';
  let timeout;
  try {
    const [OCR, screenshot] = await Promise.all([loadScreenshotEngine(), preparePatientScreenshot(image)]);
    if (screenshotJob !== job) return;
    const { data } = await new Promise((resolve, reject) => {
      job.cancel = reject;
      timeout = setTimeout(() => reject(new Error('OCR timed out')), 45000);
      OCR.createWorker('eng', OCR.OEM.LSTM_ONLY, {
        workerPath: new URL('worker.min.js', patientScreenshotAssets).href,
        corePath: new URL('tesseract-core-lstm.wasm.js', patientScreenshotAssets).href,
        langPath: patientScreenshotAssets.href,
        workerBlobURL: false,
        cacheMethod: 'none',
        errorHandler: reject
      }).then(async worker => {
        if (screenshotJob !== job) {
          await worker.terminate();
          return;
        }
        job.worker = worker;
        await worker.setParameters({ tessedit_pageseg_mode: OCR.PSM.SPARSE_TEXT });
        resolve(await worker.recognize(screenshot, {}, { text: true, tsv: true }));
      }).catch(reject);
    });
    if (screenshotJob !== job) return;
    const result = parsePatientScreenshot(data.text, data.tsv);
    showScreenshotReview(result);
    screenshotStatus.textContent = Object.keys(result).length
      ? 'Check the values and units against the chart. Uncheck anything you want to skip.'
      : 'No clear values found. Try cropping to the labels and measurements, or enter them manually.';
  } catch {
    if (screenshotJob === job) screenshotStatus.textContent = 'Could not read this image. Try another screenshot.';
  } finally {
    clearTimeout(timeout);
    if (screenshotJob === job) {
      screenshotJob = null;
      setScreenshotBusy(false);
      await job.worker?.terminate();
    }
  }
}

screenshotCapture.addEventListener('click', capturePatientScreenshot);
screenshotChoose.addEventListener('click', () => screenshotFile.click());
screenshotFile.addEventListener('change', () => {
  const [file] = screenshotFile.files;
  screenshotFile.value = '';
  if (file) readPatientScreenshot(file);
});
screenshotDialog.addEventListener('paste', event => {
  const image = [...event.clipboardData.files].find(file => file.type.startsWith('image/'));
  if (!image) return;
  event.preventDefault();
  readPatientScreenshot(image);
});
screenshotValues.addEventListener('change', () => {
  screenshotApply.disabled = !screenshotValues.querySelector('input:checked');
});
document.getElementById('patient-screenshot-close').addEventListener('click', () => screenshotDialog.close());
screenshotDialog.addEventListener('close', () => {
  screenshotJob?.cancel?.(new Error('Import closed'));
  screenshotJob?.worker?.terminate();
  screenshotJob = null;
  screenshotCaptureJob?.cancel?.(new Error('Import closed'));
  screenshotCaptureJob?.stream?.getTracks().forEach(track => track.stop());
  screenshotCaptureJob = null;
  setScreenshotBusy(false);
  resetScreenshotReview();
});
screenshotApply.addEventListener('click', () => {
  const selected = [...screenshotValues.querySelectorAll('input:checked')].map(input => input.value);
  if (!selected.length) return;
  const imported = Object.fromEntries(selected.map(field => [field, screenshotResult[field]]));
  syncPatientUnitButtons(imported.height?.unit ?? STATE.htUnit, imported.weight?.unit ?? STATE.wtUnit);
  for (const field of ['height', 'weight', 'scr']) {
    if (!imported[field]) continue;
    set(field, imported[field].value);
    set('fu-' + field, imported[field].value);
  }
  if (imported.gender) applyPatientGenderSelection(imported.gender.value);
  patientPlausibility('main', { allowIncomplete: true });
  patientPlausibility('fu', { allowIncomplete: true });
  calcInitialDosing(true);
  if (sv('fu-goal-val') === 'auc') calcFuAucAuto();
  else calcSSTAuto();
  updateFuNote();
  updateMgKgHints();
  screenshotDialog.close();
});
