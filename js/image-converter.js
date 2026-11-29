const imageInput = document.getElementById('imageFile');
const imagePreview = document.getElementById('imagePreview');
const imagePreviewWrap = document.getElementById('imagePreviewWrap');
const imageFileInfo = document.getElementById('imageFileInfo');
const imageFormat = document.getElementById('imageFormat');
const convertImageButton = document.getElementById('convertImage');
const imageStatus = document.getElementById('imageStatus');
const imageDownload = document.getElementById('imageDownload');
const openCameraButton = document.getElementById('openCamera');
const cameraPanel = document.getElementById('cameraPanel');
const cameraVideo = document.getElementById('cameraVideo');
const cameraCaptureCanvas = document.getElementById('cameraCaptureCanvas');
const capturePhotoButton = document.getElementById('capturePhoto');
const switchCameraButton = document.getElementById('switchCamera');
const finishScanButton = document.getElementById('finishScan');
const cameraStatus = document.getElementById('cameraStatus');
const autoCropDocument = document.getElementById('autoCropDocument');
const scannedGallery = document.getElementById('scannedGallery');
const scanThumbnails = document.getElementById('scanThumbnails');
const scanSelectionStatus = document.getElementById('scanSelectionStatus');
const selectAllScansButton = document.getElementById('selectAllScans');
const clearScansButton = document.getElementById('clearScans');
let selectedImageFile = null;
let imageSource = null;
let selectedImageFiles = [];
let imageSources = [];
let imageDownloadUrl = null;
let cameraStream = null;
let cameraFacingMode = 'environment';
let scannedFiles = [];
let scanComplete = false;
let openCvPromise = null;
let imageProcessingId = 0;

function formatSize(bytes) {
  return bytes < 1024 * 1024
    ? `${(bytes / 1024).toFixed(1)} KB`
    : `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

function clearImageDownload() {
  imageDownload.classList.add('hidden');
  imageDownload.removeAttribute('href');
  if (imageDownloadUrl) URL.revokeObjectURL(imageDownloadUrl);
  imageDownloadUrl = null;
}

function loadOpenCv() {
  if (window.cv && window.cv.Mat && window.cv.imread) return Promise.resolve(window.cv);
  if (openCvPromise) return openCvPromise;

  openCvPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    let pollTimer;
    let settled = false;
    const timeout = setTimeout(() => {
      settled = true;
      clearTimeout(pollTimer);
      reject(new Error('OpenCV.js load timed out'));
    }, 45000);
    const checkReady = () => {
      if (settled) return;
      if (window.cv && window.cv.Mat && window.cv.imread) {
        settled = true;
        clearTimeout(timeout);
        clearTimeout(pollTimer);
        resolve(window.cv);
      } else {
        pollTimer = setTimeout(checkReady, 100);
      }
    };

    script.src = 'https://docs.opencv.org/4.13.0/opencv.js';
    script.async = true;
    script.onload = checkReady;
    script.onerror = () => {
      settled = true;
      clearTimeout(timeout);
      clearTimeout(pollTimer);
      reject(new Error('OpenCV.js could not be loaded'));
    };
    document.head.appendChild(script);
  }).catch(error => {
    openCvPromise = null;
    throw error;
  });

  return openCvPromise;
}

function distanceBetween(first, second) {
  return Math.hypot(first.x - second.x, first.y - second.y);
}

async function cropDocument(file) {
  const cv = await loadOpenCv();
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1800 / bitmap.width, 1800 / bitmap.height);
  const analysisCanvas = document.createElement('canvas');
  analysisCanvas.width = Math.max(1, Math.round(bitmap.width * scale));
  analysisCanvas.height = Math.max(1, Math.round(bitmap.height * scale));
  analysisCanvas.getContext('2d').drawImage(bitmap, 0, 0, analysisCanvas.width, analysisCanvas.height);
  bitmap.close();

  let source;
  let gray;
  let blurred;
  let edges;
  let contours;
  let hierarchy;
  let srcPoints;
  let dstPoints;
  let transform;
  let warped;

  try {
    source = cv.imread(analysisCanvas);
    gray = new cv.Mat();
    blurred = new cv.Mat();
    edges = new cv.Mat();
    contours = new cv.MatVector();
    hierarchy = new cv.Mat();
    cv.cvtColor(source, gray, cv.COLOR_RGBA2GRAY);
    cv.GaussianBlur(gray, blurred, new cv.Size(5, 5), 0);
    cv.Canny(blurred, edges, 50, 150);
    cv.findContours(edges, contours, hierarchy, cv.RETR_LIST, cv.CHAIN_APPROX_SIMPLE);

    let bestCorners = null;
    const imageArea = analysisCanvas.width * analysisCanvas.height;
    let bestArea = imageArea * 0.18;
    for (let index = 0; index < contours.size(); index++) {
      const contour = contours.get(index);
      const area = cv.contourArea(contour);
      if (area > bestArea && area < imageArea * 0.97) {
        const approximation = new cv.Mat();
        cv.approxPolyDP(contour, approximation, 0.02 * cv.arcLength(contour, true), true);
        if (approximation.rows === 4 && cv.isContourConvex(approximation)) {
          bestArea = area;
          bestCorners = Array.from({ length: 4 }, (_, pointIndex) => ({
            x: approximation.data32S[pointIndex * 2],
            y: approximation.data32S[pointIndex * 2 + 1]
          }));
        }
        approximation.delete();
      }
      contour.delete();
    }

    if (!bestCorners) return null;

    const topLeft = bestCorners.reduce((best, point) => point.x + point.y < best.x + best.y ? point : best);
    const bottomRight = bestCorners.reduce((best, point) => point.x + point.y > best.x + best.y ? point : best);
    const topRight = bestCorners.reduce((best, point) => point.y - point.x < best.y - best.x ? point : best);
    const bottomLeft = bestCorners.reduce((best, point) => point.y - point.x > best.y - best.x ? point : best);
    const width = Math.round(Math.max(distanceBetween(bottomRight, bottomLeft), distanceBetween(topRight, topLeft)));
    const height = Math.round(Math.max(distanceBetween(topRight, bottomRight), distanceBetween(topLeft, bottomLeft)));
    if (width < 2 || height < 2) return null;

    srcPoints = cv.matFromArray(4, 1, cv.CV_32FC2, [
      topLeft.x, topLeft.y,
      topRight.x, topRight.y,
      bottomRight.x, bottomRight.y,
      bottomLeft.x, bottomLeft.y
    ]);
    dstPoints = cv.matFromArray(4, 1, cv.CV_32FC2, [
      0, 0, width - 1, 0, width - 1, height - 1, 0, height - 1
    ]);
    transform = cv.getPerspectiveTransform(srcPoints, dstPoints);
    warped = new cv.Mat();
    cv.warpPerspective(source, warped, transform, new cv.Size(width, height), cv.INTER_LINEAR, cv.BORDER_CONSTANT, new cv.Scalar(255, 255, 255, 255));

    const outputCanvas = document.createElement('canvas');
    cv.imshow(outputCanvas, warped);
    return await new Promise((resolve, reject) => {
      outputCanvas.toBlob(blob => blob ? resolve(blob) : reject(new Error(t('image.error.canvas'))), 'image/jpeg', 0.94);
    });
  } finally {
    [source, gray, blurred, edges, contours, hierarchy, srcPoints, dstPoints, transform, warped]
      .filter(Boolean)
      .forEach(mat => mat.delete());
  }
}

function renderScannedPages() {
  scanThumbnails.replaceChildren();
  scannedGallery.classList.toggle('hidden', scannedFiles.length === 0);

  scannedFiles.forEach((scan, index) => {
    const card = document.createElement('div');
    card.className = 'overflow-hidden rounded-xl border border-slate-200 bg-slate-50';

    const image = document.createElement('img');
    image.src = scan.url;
    image.alt = t('image.camera.page', { number: index + 1 });
    image.className = 'aspect-[3/4] w-full object-contain bg-slate-100';

    const actions = document.createElement('div');
    actions.className = 'flex items-center justify-between gap-2 p-2';

    const label = document.createElement('label');
    label.className = 'flex min-w-0 items-center gap-2 text-sm font-semibold text-slate-700';
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = scan.selected;
    checkbox.dataset.scanIndex = String(index);
    checkbox.className = 'h-4 w-4 shrink-0 accent-violet-600';
    const pageName = document.createElement('span');
    pageName.className = 'truncate';
    pageName.textContent = t('image.camera.page', { number: index + 1 });
    label.append(checkbox, pageName);

    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.dataset.deleteScanIndex = String(index);
    deleteButton.setAttribute('aria-label', t('image.camera.delete'));
    deleteButton.className = 'shrink-0 rounded-lg px-2 py-1 text-sm font-semibold text-red-600 hover:bg-red-50';
    deleteButton.textContent = '×';
    actions.append(label, deleteButton);
    card.append(image, actions);
    scanThumbnails.append(card);
  });

  const selectedCount = scannedFiles.filter(scan => scan.selected).length;
  scanSelectionStatus.textContent = scannedFiles.length
    ? t('image.camera.selected', { selected: selectedCount, total: scannedFiles.length })
    : t('image.camera.empty');
}

function clearScannedPages() {
  scannedFiles.forEach(scan => URL.revokeObjectURL(scan.url));
  scannedFiles = [];
  scanComplete = false;
  renderScannedPages();
}

function useSelectedScans() {
  const files = scannedFiles.filter(scan => scan.selected).map(scan => scan.file);
  processImageFiles(files);
}

async function decodeImage(file) {
  const isTiff = /\.tiff?$/i.test(file.name) || file.type === 'image/tiff';
  if (isTiff) {
    const buffer = await file.arrayBuffer();
    const directories = UTIF.decode(buffer);
    if (!directories.length) throw new Error(t('image.error.tiff'));
    UTIF.decodeImage(buffer, directories[0]);
    const width = directories[0].width;
    const height = directories[0].height;
    if (!width || !height || width * height > 40000000) throw new Error(t('image.error.dimensions'));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    const rgba = new Uint8ClampedArray(UTIF.toRGBA8(directories[0]));
    context.putImageData(new ImageData(rgba, width, height), 0, 0);
    return canvas;
  }

  const bitmap = await createImageBitmap(file);
  if (bitmap.width * bitmap.height > 40000000) {
    bitmap.close();
    throw new Error(t('image.error.dimensions'));
  }
  return bitmap;
}

async function processImageFiles(files) {
  const processingId = ++imageProcessingId;
  clearImageDownload();
  imagePreviewWrap.classList.add('hidden');
  if (imageSource && typeof imageSource.close === 'function') imageSource.close();
  imageSource = null;
  imageSources.forEach(source => {
    if (source !== imageSource && typeof source.close === 'function') source.close();
  });
  imageSources = [];
  selectedImageFiles = [];
  selectedImageFile = null;
  convertImageButton.disabled = true;

  if (!files.length) {
    convertImageButton.textContent = t('image.button.choose');
    imageStatus.textContent = t('image.camera.noSelection');
    return;
  }
  for (const selectedFile of files) {
    if (selectedFile.size > 50 * 1024 * 1024) {
      imageStatus.textContent = t('image.error.tooLarge');
      return;
    }
    if (!/\.(jpe?g|png|tiff?)$/i.test(selectedFile.name)) {
      imageStatus.textContent = t('image.error.type');
      return;
    }
  }

  imageStatus.textContent = t('image.status.reading');
  const decodedSources = [];
  try {
    for (const selectedFile of files) {
      const source = await decodeImage(selectedFile);
      if (processingId !== imageProcessingId) {
        if (typeof source.close === 'function') source.close();
        decodedSources.forEach(item => {
          if (typeof item.close === 'function') item.close();
        });
        return;
      }
      decodedSources.push(source);
    }
    if (processingId !== imageProcessingId) return;
    imageSources = decodedSources;
    selectedImageFiles = files;
    selectedImageFile = files[0];
    imageSource = imageSources[0];
    const fileCount = files.length > 1 ? ` · ${files.length} ${t('image.files')}` : '';
    imageFileInfo.textContent = `${selectedImageFile.name} · ${imageSource.width} × ${imageSource.height} · ${formatSize(selectedImageFile.size)}${fileCount}`;
    const scale = Math.min(1, 1000 / imageSource.width, 600 / imageSource.height);
    imagePreview.width = Math.max(1, Math.round(imageSource.width * scale));
    imagePreview.height = Math.max(1, Math.round(imageSource.height * scale));
    imagePreview.getContext('2d').drawImage(imageSource, 0, 0, imagePreview.width, imagePreview.height);
    imagePreviewWrap.classList.remove('hidden');
    imageStatus.textContent = t('image.status.ready');
    convertImageButton.disabled = false;
    convertImageButton.textContent = t('image.button.convert');
  } catch (error) {
    decodedSources.forEach(source => {
      if (typeof source.close === 'function') source.close();
    });
    if (processingId !== imageProcessingId) return;
    console.error(error);
    imageStatus.textContent = error.message || t('image.error.decode');
  }
}

imageInput.addEventListener('change', event => {
  clearScannedPages();
  processImageFiles(Array.from(event.target.files));
});

async function startCamera() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    cameraStatus.textContent = t('image.camera.unsupported');
    capturePhotoButton.disabled = true;
    switchCameraButton.disabled = true;
    finishScanButton.disabled = false;
    return;
  }
  cameraStatus.textContent = t('image.camera.starting');
  capturePhotoButton.disabled = true;
  switchCameraButton.disabled = true;
  finishScanButton.disabled = true;
  try {
    if (cameraStream) cameraStream.getTracks().forEach(track => track.stop());
    cameraStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: cameraFacingMode }, width: { ideal: 1920 }, height: { ideal: 1080 } },
      audio: false
    });
    cameraVideo.srcObject = cameraStream;
    await cameraVideo.play();
    cameraStatus.textContent = t('image.camera.ready');
    capturePhotoButton.disabled = false;
    switchCameraButton.disabled = false;
    finishScanButton.disabled = false;
  } catch (error) {
    console.error(error);
    cameraStatus.textContent = t('image.camera.error');
    capturePhotoButton.disabled = true;
    switchCameraButton.disabled = false;
    finishScanButton.disabled = false;
  }
}

function stopCamera() {
  if (cameraStream) {
    cameraStream.getTracks().forEach(track => track.stop());
    cameraStream = null;
  }
  cameraVideo.srcObject = null;
}

openCameraButton.addEventListener('click', () => {
  scanComplete = false;
  cameraPanel.classList.remove('hidden');
  openCameraButton.classList.add('hidden');
  startCamera();
});

capturePhotoButton.addEventListener('click', async () => {
  if (!cameraStream || cameraVideo.readyState < 2) return;
  capturePhotoButton.disabled = true;
  switchCameraButton.disabled = true;
  finishScanButton.disabled = true;
  cameraCaptureCanvas.width = cameraVideo.videoWidth;
  cameraCaptureCanvas.height = cameraVideo.videoHeight;
  const context = cameraCaptureCanvas.getContext('2d');
  context.drawImage(cameraVideo, 0, 0, cameraCaptureCanvas.width, cameraCaptureCanvas.height);
  try {
    const blob = await new Promise((resolve, reject) => {
      cameraCaptureCanvas.toBlob(result => result ? resolve(result) : reject(new Error(t('image.error.canvas'))), 'image/jpeg', 0.92);
    });
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    let file = new File([blob], `scan-${timestamp}-${String(scannedFiles.length + 1).padStart(2, '0')}.jpg`, { type: 'image/jpeg' });
    let cropResult = t('image.camera.crop.notFound');
    if (autoCropDocument.checked) {
      cameraStatus.textContent = t('image.camera.crop.loading');
      try {
        const croppedBlob = await cropDocument(file);
        if (croppedBlob) {
          file = new File([croppedBlob], file.name, { type: 'image/jpeg' });
          cropResult = t('image.camera.crop.done');
        }
      } catch (error) {
        console.error(error);
        cropResult = t('image.camera.crop.error');
      }
    } else {
      cropResult = '';
    }

    scannedFiles.push({ file, selected: true, url: URL.createObjectURL(file) });
    renderScannedPages();
    const countStatus = t('image.camera.captured', { count: scannedFiles.length });
    cameraStatus.textContent = cropResult ? `${countStatus} · ${cropResult}` : countStatus;
  } catch (error) {
    console.error(error);
    cameraStatus.textContent = error.message || t('image.error.canvas');
  } finally {
    capturePhotoButton.disabled = !cameraStream;
    switchCameraButton.disabled = !cameraStream;
    finishScanButton.disabled = false;
  }
});

switchCameraButton.addEventListener('click', () => {
  cameraFacingMode = cameraFacingMode === 'environment' ? 'user' : 'environment';
  startCamera();
});

finishScanButton.addEventListener('click', () => {
  stopCamera();
  cameraPanel.classList.add('hidden');
  openCameraButton.classList.remove('hidden');
  scanComplete = true;
  if (!scannedFiles.length) {
    cameraStatus.textContent = '';
    return;
  }
  useSelectedScans();
});

scanThumbnails.addEventListener('change', event => {
  const index = Number(event.target.dataset.scanIndex);
  if (!Number.isInteger(index) || !scannedFiles[index]) return;
  scannedFiles[index].selected = event.target.checked;
  renderScannedPages();
  if (scanComplete) useSelectedScans();
});

scanThumbnails.addEventListener('click', event => {
  const button = event.target.closest('[data-delete-scan-index]');
  if (!button) return;
  const index = Number(button.dataset.deleteScanIndex);
  if (!Number.isInteger(index) || !scannedFiles[index]) return;
  URL.revokeObjectURL(scannedFiles[index].url);
  scannedFiles.splice(index, 1);
  renderScannedPages();
  if (scanComplete) useSelectedScans();
});

selectAllScansButton.addEventListener('click', () => {
  scannedFiles.forEach(scan => { scan.selected = true; });
  renderScannedPages();
  if (scanComplete) useSelectedScans();
});

clearScansButton.addEventListener('click', () => {
  const shouldUpdateConversion = scanComplete;
  clearScannedPages();
  if (shouldUpdateConversion) processImageFiles([]);
});

imageFormat.addEventListener('change', clearImageDownload);

convertImageButton.addEventListener('click', async () => {
  if (!selectedImageFile || !imageSource) return;
  convertImageButton.disabled = true;
  imageStatus.textContent = t('image.status.converting');
  clearImageDownload();
  try {
    if (imageFormat.value === 'application/pdf') {
      if (!window.jspdf || !window.jspdf.jsPDF) throw new Error(t('image.error.conversion'));
      const { jsPDF } = window.jspdf;
      let pdf = null;

      for (let index = 0; index < imageSources.length; index++) {
        const source = imageSources[index];
        const landscape = source.width > source.height;
        if (index === 0) {
          pdf = new jsPDF({ orientation: landscape ? 'landscape' : 'portrait', unit: 'mm', format: 'a4', compress: true });
        } else {
          pdf.addPage('a4', landscape ? 'landscape' : 'portrait');
        }

        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();
        const margin = 10;
        const scale = Math.min((pageWidth - margin * 2) / (source.width * 0.264583), (pageHeight - margin * 2) / (source.height * 0.264583));
        const renderWidth = source.width * 0.264583 * scale;
        const renderHeight = source.height * 0.264583 * scale;
        const x = (pageWidth - renderWidth) / 2;
        const y = (pageHeight - renderHeight) / 2;

        const canvas = document.createElement('canvas');
        canvas.width = source.width;
        canvas.height = source.height;
        const context = canvas.getContext('2d');
        context.fillStyle = '#ffffff';
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(source, 0, 0);
        pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', x, y, renderWidth, renderHeight, undefined, 'FAST');
      }

      const blob = pdf.output('blob');
      const baseName = selectedImageFile.name.replace(/\.[^.]+$/, '');
      imageDownloadUrl = URL.createObjectURL(blob);
      imageDownload.href = imageDownloadUrl;
      imageDownload.download = `${baseName}.pdf`;
      imageDownload.classList.remove('hidden');
      imageDownload.textContent = t('image.download.pdf');
      imageStatus.textContent = t('image.status.success', { size: formatSize(blob.size) });
      return;
    }

    const width = imageSource.width;
    const height = imageSource.height;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (imageFormat.value === 'image/jpeg') {
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, width, height);
    }
    context.drawImage(imageSource, 0, 0);

    let blob;
    if (imageFormat.value === 'image/tiff') {
      const pixels = context.getImageData(0, 0, width, height);
      const encoded = UTIF.encodeImage(pixels.data, width, height);
      blob = new Blob([encoded], { type: 'image/tiff' });
    } else {
      blob = await new Promise((resolve, reject) => {
        canvas.toBlob(result => result ? resolve(result) : reject(new Error(t('image.error.canvas'))), imageFormat.value, 0.92);
      });
    }

    const extensions = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/tiff': 'tif' };
    const baseName = selectedImageFile.name.replace(/\.[^.]+$/, '');
    imageDownloadUrl = URL.createObjectURL(blob);
    imageDownload.href = imageDownloadUrl;
    imageDownload.download = `${baseName}.${extensions[imageFormat.value]}`;
    imageDownload.classList.remove('hidden');
    imageDownload.textContent = t('image.download');
    imageStatus.textContent = t('image.status.success', { size: formatSize(blob.size) });
  } catch (error) {
    console.error(error);
    imageStatus.textContent = error.message || t('image.error.conversion');
  } finally {
    convertImageButton.disabled = false;
  }
});