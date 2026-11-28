pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

const pdfFile = document.getElementById('pdfFile');
const dropZone = document.getElementById('dropZone');
const fileInfo = document.getElementById('fileInfo');
const fileName = document.getElementById('fileName');
const fileMeta = document.getElementById('fileMeta');
const removeFile = document.getElementById('removeFile');
const preview = document.getElementById('preview');
const previewCanvas = document.getElementById('previewCanvas');
const convertBtn = document.getElementById('convertBtn');
const progressWrap = document.getElementById('progressWrap');
const progressBar = document.getElementById('progressBar');
const progressText = document.getElementById('progressText');
const progressLabel = document.getElementById('progressLabel');
const downloadLink = document.getElementById('downloadLink');
let selectedFile = null;
let pdfDocument = null;

function formatSize(bytes) {
  return bytes < 1024 * 1024
    ? `${(bytes / 1024).toFixed(1)} KB`
    : `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

function setProgress(percent, label) {
  progressWrap.classList.remove('hidden');
  progressBar.style.width = `${percent}%`;
  progressText.textContent = `${percent}%`;
  if (label) progressLabel.textContent = label;
}

function resetDownload() {
  downloadLink.classList.add('hidden');
  downloadLink.removeAttribute('href');
}

async function handleFile(file) {
  resetDownload();
  if (!file || file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
    alert(t('pdf.error.onlyPdf'));
    return;
  }
  if (file.size > 50 * 1024 * 1024) {
    alert(t('pdf.error.tooLarge'));
    return;
  }

  selectedFile = file;
  fileName.textContent = file.name;
  fileMeta.textContent = `${formatSize(file.size)} · ${t('pdf.button.reading')}`;
  fileInfo.classList.remove('hidden');
  fileInfo.classList.add('flex');
  convertBtn.disabled = true;
  convertBtn.textContent = t('pdf.button.reading');
  preview.classList.add('hidden');

  try {
    const buffer = await file.arrayBuffer();
    pdfDocument = await pdfjsLib.getDocument({ data: buffer }).promise;
    fileMeta.textContent = `${formatSize(file.size)} · ${pdfDocument.numPages} ${t('pdf.pages')}`;
    convertBtn.disabled = false;
    convertBtn.textContent = t('pdf.button.convert');

    const page = await pdfDocument.getPage(1);
    const viewport = page.getViewport({ scale: 1 });
    const scale = Math.min(1.5, 900 / viewport.width);
    const displayViewport = page.getViewport({ scale });
    previewCanvas.width = displayViewport.width;
    previewCanvas.height = displayViewport.height;
    await page.render({ canvasContext: previewCanvas.getContext('2d'), viewport: displayViewport }).promise;
    preview.classList.remove('hidden');
  } catch (error) {
    console.error(error);
    selectedFile = null;
    pdfDocument = null;
    fileMeta.textContent = t('pdf.error.unreadable');
    convertBtn.disabled = true;
    convertBtn.textContent = t('pdf.button.choose');
  }
}

pdfFile.addEventListener('change', event => handleFile(event.target.files[0]));
removeFile.addEventListener('click', () => {
  pdfFile.value = '';
  selectedFile = null;
  pdfDocument = null;
  fileInfo.classList.add('hidden');
  fileInfo.classList.remove('flex');
  preview.classList.add('hidden');
  resetDownload();
  progressWrap.classList.add('hidden');
  convertBtn.disabled = true;
  convertBtn.textContent = t('pdf.button.choose');
});

['dragenter', 'dragover'].forEach(type => dropZone.addEventListener(type, event => {
  event.preventDefault();
  dropZone.classList.add('border-blue-500', 'bg-blue-50');
}));
['dragleave', 'drop'].forEach(type => dropZone.addEventListener(type, event => {
  event.preventDefault();
  dropZone.classList.remove('border-blue-500', 'bg-blue-50');
}));
dropZone.addEventListener('drop', event => handleFile(event.dataTransfer.files[0]));

document.querySelectorAll('.format-option').forEach(option => {
  option.addEventListener('change', () => {
    document.querySelectorAll('.format-option').forEach(item => item.classList.remove('ring-2'));
    if (option.querySelector('input').checked) option.classList.add('ring-2');
  });
  if (option.querySelector('input').checked) option.classList.add('ring-2');
});

function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  downloadLink.href = url;
  downloadLink.download = name;
  downloadLink.textContent = t('pdf.download');
  downloadLink.classList.remove('hidden');
}

async function convertToImages(format) {
  const zip = new JSZip();
  const baseName = selectedFile.name.replace(/\.pdf$/i, '');
  for (let pageNumber = 1; pageNumber <= pdfDocument.numPages; pageNumber++) {
    setProgress(Math.round(((pageNumber - 1) / pdfDocument.numPages) * 100), t('pdf.progress.convertPage', { current: pageNumber, total: pdfDocument.numPages }));
    const page = await pdfDocument.getPage(pageNumber);
    const viewport = page.getViewport({ scale: 2 });
    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
    const mime = format === 'jpeg' ? 'image/jpeg' : 'image/png';
    const quality = format === 'jpeg' ? 0.92 : undefined;
    const blob = await new Promise(resolve => canvas.toBlob(resolve, mime, quality));
    zip.file(`page-${String(pageNumber).padStart(3, '0')}.${format === 'jpeg' ? 'jpg' : 'png'}`, blob);
  }
  setProgress(100, t('pdf.progress.zip'));
  const zipBlob = await zip.generateAsync({ type: 'blob' });
  downloadBlob(zipBlob, `${baseName}-images.zip`);
}

async function convertToText(format) {
  let allText = '';
  for (let pageNumber = 1; pageNumber <= pdfDocument.numPages; pageNumber++) {
    setProgress(Math.round(((pageNumber - 1) / pdfDocument.numPages) * 100), t('pdf.progress.readPage', { current: pageNumber, total: pdfDocument.numPages }));
    const page = await pdfDocument.getPage(pageNumber);
    const content = await page.getTextContent();
    const pageText = content.items.map(item => item.str).join(' ').replace(/\s+/g, ' ').trim();
    allText += `${pageNumber > 1 ? '\n\n' : ''}--- ${t('pdf.page')} ${pageNumber} ---\n${pageText}`;
  }

  if (format === 'doc') {
    const html = `<html><head><meta charset="utf-8"></head><body>${allText.split('\n').map(line => `<p>${line.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</p>`).join('')}</body></html>`;
    downloadBlob(new Blob([html], { type: 'application/msword;charset=utf-8' }), `${selectedFile.name.replace(/\.pdf$/i, '')}.doc`);
  } else {
    downloadBlob(new Blob([allText], { type: 'text/plain;charset=utf-8' }), `${selectedFile.name.replace(/\.pdf$/i, '')}.txt`);
  }
  setProgress(100, t('pdf.progress.done'));
}

convertBtn.addEventListener('click', async () => {
  if (!selectedFile || !pdfDocument) return;
  const format = document.querySelector('input[name="format"]:checked').value;
  convertBtn.disabled = true;
  convertBtn.textContent = t('pdf.button.processing');
  resetDownload();
  try {
    if (format === 'png' || format === 'jpeg') await convertToImages(format);
    else await convertToText(format);
  } catch (error) {
    console.error(error);
    alert(t('pdf.error.conversion'));
    progressWrap.classList.add('hidden');
  } finally {
    convertBtn.disabled = false;
    convertBtn.textContent = t('pdf.button.convert');
  }
});