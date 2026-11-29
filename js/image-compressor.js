const compressorForm = document.getElementById('compressorForm');
const compressFile = document.getElementById('compressFile');
const compressQuality = document.getElementById('compressQuality');
const compressFormat = document.getElementById('compressFormat');
const compressStatus = document.getElementById('compressStatus');
const compressError = document.getElementById('compressError');
const compressResult = document.getElementById('compressResult');
const compressSubmit = document.getElementById('compressSubmit');
let compressedImageUrl = '';

function clearCompressionResult() {
  if (compressedImageUrl) URL.revokeObjectURL(compressedImageUrl);
  compressedImageUrl = '';
  compressResult.classList.add('hidden');
  compressStatus.classList.add('hidden');
  compressError.classList.add('hidden');
}

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  const units = ['KB', 'MB', 'GB'];
  let size = bytes / 1024;
  let unitIndex = 0;
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex += 1;
  }
  return `${new Intl.NumberFormat(document.documentElement.lang === 'th' ? 'th-TH' : 'en-US', { maximumFractionDigits: 2 }).format(size)} ${units[unitIndex]}`;
}

function loadImage(file) {
  if (typeof createImageBitmap === 'function') return createImageBitmap(file);
  return new Promise((resolve, reject) => {
    const image = new Image();
    const url = URL.createObjectURL(file);
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve({ width: image.naturalWidth, height: image.naturalHeight, image });
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('IMAGE_DECODE_FAILED'));
    };
    image.src = url;
  });
}

function canvasToBlob(canvas, type, quality) {
  return new Promise(resolve => canvas.toBlob(resolve, type, quality));
}

function showCompressionError(key) {
  compressError.textContent = t(key);
  compressError.classList.remove('hidden');
  compressStatus.classList.add('hidden');
}

compressQuality.addEventListener('input', () => {
  document.getElementById('compressQualityValue').textContent = `${Math.round(Number(compressQuality.value) * 100)}%`;
  clearCompressionResult();
});
compressFile.addEventListener('change', clearCompressionResult);
compressFormat.addEventListener('change', clearCompressionResult);

compressorForm.addEventListener('submit', async event => {
  event.preventDefault();
  clearCompressionResult();
  const file = compressFile.files[0];
  if (!file) {
    showCompressionError('compress.error.file');
    return;
  }
  if (file.size > 50 * 1024 * 1024) {
    showCompressionError('compress.error.tooLarge');
    return;
  }
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    showCompressionError('compress.error.type');
    return;
  }

  compressSubmit.disabled = true;
  compressStatus.textContent = t('compress.status.processing');
  compressStatus.classList.remove('hidden');
  let image;
  try {
    image = await loadImage(file);
    const width = image.width;
    const height = image.height;
    if (!width || !height || width > 16384 || height > 16384 || width * height > 40000000) {
      showCompressionError('compress.error.dimensions');
      return;
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('CANVAS_CONTEXT_UNAVAILABLE');
    if (compressFormat.value === 'image/jpeg') {
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, width, height);
    }
    context.drawImage(image.image || image, 0, 0, width, height);
    const blob = await canvasToBlob(canvas, compressFormat.value, Number(compressQuality.value));
    if (!blob || blob.type !== compressFormat.value) {
      showCompressionError('compress.error.unsupported');
      return;
    }

    const extension = compressFormat.value === 'image/jpeg' ? 'jpg' : 'webp';
    const baseName = file.name.replace(/\.[^.]+$/, '') || 'image';
    compressedImageUrl = URL.createObjectURL(blob);
    const download = document.getElementById('compressDownload');
    download.href = compressedImageUrl;
    download.download = `${baseName}-compressed.${extension}`;
    document.getElementById('compressInputSize').textContent = formatFileSize(file.size);
    document.getElementById('compressOutputSize').textContent = formatFileSize(blob.size);
    compressResult.classList.remove('hidden');

    const difference = (file.size - blob.size) / file.size * 100;
    if (difference > 0) {
      compressStatus.textContent = t('compress.status.success', { percent: new Intl.NumberFormat(document.documentElement.lang === 'th' ? 'th-TH' : 'en-US', { maximumFractionDigits: 1 }).format(difference) });
    } else {
      const alternativeFormat = compressFormat.value === 'image/webp' ? 'compress.format.jpeg' : 'compress.format.webp';
      compressStatus.textContent = t('compress.status.larger', { format: t(alternativeFormat) });
    }
    compressStatus.classList.remove('hidden');
  } catch (error) {
    console.error('Image compression failed:', error);
    showCompressionError(error.message === 'IMAGE_DECODE_FAILED' ? 'compress.error.decode' : 'compress.error.process');
  } finally {
    if (image && typeof image.close === 'function') image.close();
    compressSubmit.disabled = false;
  }
});

window.addEventListener('beforeunload', () => {
  if (compressedImageUrl) URL.revokeObjectURL(compressedImageUrl);
});
