const imageInput = document.getElementById('imageFile');
const imagePreview = document.getElementById('imagePreview');
const imagePreviewWrap = document.getElementById('imagePreviewWrap');
const imageFileInfo = document.getElementById('imageFileInfo');
const imageFormat = document.getElementById('imageFormat');
const convertImageButton = document.getElementById('convertImage');
const imageStatus = document.getElementById('imageStatus');
const imageDownload = document.getElementById('imageDownload');
let selectedImageFile = null;
let imageSource = null;
let imageSources = [];
let imageDownloadUrl = null;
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
  imageSources.forEach(source => {
    if (typeof source.close === 'function') source.close();
  });
  imageSource = null;
  imageSources = [];
  selectedImageFile = null;
  convertImageButton.disabled = true;

  if (!files.length) {
    convertImageButton.textContent = t('image.button.choose');
    imageStatus.textContent = t('image.error.noSelection');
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
  processImageFiles(Array.from(event.target.files));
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