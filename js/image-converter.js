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
let imageDownloadUrl = null;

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

imageInput.addEventListener('change', async event => {
  const file = event.target.files[0];
  clearImageDownload();
  imagePreviewWrap.classList.add('hidden');
  if (imageSource && typeof imageSource.close === 'function') imageSource.close();
  imageSource = null;
  selectedImageFile = null;
  convertImageButton.disabled = true;

  if (!file) return;
  if (file.size > 50 * 1024 * 1024) {
    imageStatus.textContent = t('image.error.tooLarge');
    return;
  }
  if (!/\.(jpe?g|png|tiff?)$/i.test(file.name)) {
    imageStatus.textContent = t('image.error.type');
    return;
  }

  imageStatus.textContent = t('image.status.reading');
  try {
    imageSource = await decodeImage(file);
    selectedImageFile = file;
    imageFileInfo.textContent = `${file.name} · ${imageSource.width} × ${imageSource.height} · ${formatSize(file.size)}`;
    const scale = Math.min(1, 1000 / imageSource.width, 600 / imageSource.height);
    imagePreview.width = Math.max(1, Math.round(imageSource.width * scale));
    imagePreview.height = Math.max(1, Math.round(imageSource.height * scale));
    imagePreview.getContext('2d').drawImage(imageSource, 0, 0, imagePreview.width, imagePreview.height);
    imagePreviewWrap.classList.remove('hidden');
    imageStatus.textContent = t('image.status.ready');
    convertImageButton.disabled = false;
    convertImageButton.textContent = t('image.button.convert');
  } catch (error) {
    console.error(error);
    imageStatus.textContent = error.message || t('image.error.decode');
  }
});

imageFormat.addEventListener('change', clearImageDownload);

convertImageButton.addEventListener('click', async () => {
  if (!selectedImageFile || !imageSource) return;
  convertImageButton.disabled = true;
  imageStatus.textContent = t('image.status.converting');
  clearImageDownload();
  try {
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