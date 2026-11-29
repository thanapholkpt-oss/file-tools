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
let downloadUrl = '';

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
  if (downloadUrl) URL.revokeObjectURL(downloadUrl);
  downloadUrl = '';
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
  downloadUrl = URL.createObjectURL(blob);
  downloadLink.href = downloadUrl;
  downloadLink.download = name;
  downloadLink.textContent = t('pdf.download');
  downloadLink.classList.remove('hidden');
}

function escapeHtml(value) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function escapeXml(value) {
  return Array.from(value, character => {
    const codePoint = character.codePointAt(0);
    return codePoint >= 0xD800 && codePoint <= 0xDFFF ? '' : character;
  }).join('')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

async function createDocx(pageTexts) {
  const zip = new JSZip();
  const pageContent = pageTexts.map((text, pageIndex) => {
    const paragraphs = text.split(/\r?\n/).map(line => `<w:p><w:r><w:t xml:space="preserve">${escapeXml(line)}</w:t></w:r></w:p>`).join('');
    return `${pageIndex > 0 ? '<w:p><w:r><w:br w:type="page"/></w:r></w:p>' : ''}${paragraphs}`;
  }).join('');
  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${pageContent}<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/></w:sectPr></w:body></w:document>`;
  const contentTypesXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>';
  const relationshipsXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>';

  zip.file('[Content_Types].xml', contentTypesXml);
  zip.file('_rels/.rels', relationshipsXml);
  zip.file('word/document.xml', documentXml);
  return zip.generateAsync({
    type: 'blob',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  });
}

async function convertToImages(format) {
  const zip = new JSZip();
  const baseName = selectedFile.name.replace(/\.pdf$/i, '');
  const imageFormat = {
    png: { mime: 'image/png', extension: 'png' },
    jpeg: { mime: 'image/jpeg', extension: 'jpg', quality: 0.92 },
    webp: { mime: 'image/webp', extension: 'webp', quality: 0.92 }
  }[format];
  for (let pageNumber = 1; pageNumber <= pdfDocument.numPages; pageNumber++) {
    setProgress(Math.round(((pageNumber - 1) / pdfDocument.numPages) * 100), t('pdf.progress.convertPage', { current: pageNumber, total: pdfDocument.numPages }));
    const page = await pdfDocument.getPage(pageNumber);
    const viewport = page.getViewport({ scale: 2 });
    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
    const blob = await new Promise(resolve => canvas.toBlob(resolve, imageFormat.mime, imageFormat.quality));
    if (!blob || blob.type !== imageFormat.mime) throw new Error('OUTPUT_FORMAT_UNSUPPORTED');
    zip.file(`page-${String(pageNumber).padStart(3, '0')}.${imageFormat.extension}`, blob);
  }
  setProgress(100, t('pdf.progress.zip'));
  const zipBlob = await zip.generateAsync({ type: 'blob' });
  const suffix = format === 'png' || format === 'jpeg' ? 'images' : `${format}-images`;
  downloadBlob(zipBlob, `${baseName}-${suffix}.zip`);
}

async function convertToText(format) {
  const pageTexts = [];
  for (let pageNumber = 1; pageNumber <= pdfDocument.numPages; pageNumber++) {
    setProgress(Math.round(((pageNumber - 1) / pdfDocument.numPages) * 100), t('pdf.progress.readPage', { current: pageNumber, total: pdfDocument.numPages }));
    const page = await pdfDocument.getPage(pageNumber);
    const content = await page.getTextContent();
    const pageText = content.items
      .filter(item => typeof item.str === 'string')
      .map(item => `${item.str}${item.hasEOL ? '\n' : ' '}`)
      .join('')
      .replace(/[ \t]+\n/g, '\n')
      .replace(/[ \t]+/g, ' ')
      .trim();
    pageTexts.push(pageText);
  }
  const baseName = selectedFile.name.replace(/\.pdf$/i, '');
  const allText = pageTexts.map((text, index) => `--- ${t('pdf.page')} ${index + 1} ---\n${text}`).join('\n\n');

  if (format === 'docx') {
    downloadBlob(await createDocx(pageTexts), `${baseName}.docx`);
  } else if (format === 'html') {
    const sections = pageTexts.map((text, index) => `<section><h2>${escapeHtml(`${t('pdf.page')} ${index + 1}`)}</h2>${text.split(/\r?\n/).map(line => `<p>${escapeHtml(line)}</p>`).join('')}</section>`).join('\n');
    const html = `<!doctype html><html lang="${document.documentElement.lang}"><head><meta charset="utf-8"><title>${escapeHtml(baseName)}</title><style>body{font:16px/1.6 sans-serif;max-width:60rem;margin:2rem auto;padding:0 1rem}section{margin-bottom:2rem}p{white-space:pre-wrap}</style></head><body>${sections}</body></html>`;
    downloadBlob(new Blob([html], { type: 'text/html;charset=utf-8' }), `${baseName}.html`);
  } else if (format === 'md') {
    const markdown = pageTexts.map((text, index) => `## ${t('pdf.page')} ${index + 1}\n\n${text}`).join('\n\n---\n\n');
    downloadBlob(new Blob([markdown], { type: 'text/markdown;charset=utf-8' }), `${baseName}.md`);
  } else if (format === 'doc') {
    const html = `<html><head><meta charset="utf-8"></head><body>${allText.split('\n').map(line => `<p>${escapeHtml(line)}</p>`).join('')}</body></html>`;
    downloadBlob(new Blob([html], { type: 'application/msword;charset=utf-8' }), `${baseName}.doc`);
  } else {
    downloadBlob(new Blob([allText], { type: 'text/plain;charset=utf-8' }), `${baseName}.txt`);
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
    if (format === 'png' || format === 'jpeg' || format === 'webp') await convertToImages(format);
    else await convertToText(format);
  } catch (error) {
    console.error(error);
    alert(t(error.message === 'OUTPUT_FORMAT_UNSUPPORTED' ? 'pdf.error.unsupportedFormat' : 'pdf.error.conversion'));
    progressWrap.classList.add('hidden');
  } finally {
    convertBtn.disabled = false;
    convertBtn.textContent = t('pdf.button.convert');
  }
});

window.addEventListener('beforeunload', () => {
  if (downloadUrl) URL.revokeObjectURL(downloadUrl);
});