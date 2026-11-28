const videoInput = document.getElementById('videoFile');
const videoPreview = document.getElementById('videoPreview');
const videoPreviewWrap = document.getElementById('videoPreviewWrap');
const videoFileInfo = document.getElementById('videoFileInfo');
const convertVideoButton = document.getElementById('convertVideo');
const videoProgressWrap = document.getElementById('videoProgressWrap');
const videoStatus = document.getElementById('videoStatus');
const videoProgressText = document.getElementById('videoProgressText');
const videoProgressBar = document.getElementById('videoProgressBar');
const videoError = document.getElementById('videoError');
const videoDownload = document.getElementById('videoDownload');
let selectedVideoFile = null;
let videoObjectUrl = null;
let videoDownloadUrl = null;

function formatSize(bytes) {
  return bytes < 1024 * 1024
    ? `${(bytes / 1024).toFixed(1)} KB`
    : `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

function clearVideoDownload() {
  videoDownload.classList.add('hidden');
  videoDownload.removeAttribute('href');
  if (videoDownloadUrl) URL.revokeObjectURL(videoDownloadUrl);
  videoDownloadUrl = null;
}

function formatDuration(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainder = Math.floor(seconds % 60);
  return `${minutes}:${String(remainder).padStart(2, '0')}`;
}

videoInput.addEventListener('change', async event => {
  const file = event.target.files[0];
  clearVideoDownload();
  videoPreviewWrap.classList.add('hidden');
  videoError.classList.add('hidden');
  videoProgressWrap.classList.add('hidden');
  selectedVideoFile = null;
  convertVideoButton.disabled = true;

  if (!file) return;
  if (file.size > 200 * 1024 * 1024) {
    videoError.textContent = t('video.error.tooLarge');
    videoError.classList.remove('hidden');
    return;
  }
  if (!file.type.startsWith('video/') && !/\.(mp4|mov|webm|m4v|ogv|ogg|avi|mkv)$/i.test(file.name)) {
    videoError.textContent = t('video.error.type');
    videoError.classList.remove('hidden');
    return;
  }

  if (videoObjectUrl) URL.revokeObjectURL(videoObjectUrl);
  videoObjectUrl = URL.createObjectURL(file);
  videoPreview.src = videoObjectUrl;
  videoPreview.load();
  videoError.textContent = t('video.status.preparing');
  videoError.classList.remove('hidden');
  try {
    await new Promise((resolve, reject) => {
      videoPreview.addEventListener('loadedmetadata', resolve, { once: true });
      videoPreview.addEventListener('error', () => reject(new Error(t('video.error.unreadable'))), { once: true });
    });
    if (!Number.isFinite(videoPreview.duration) || videoPreview.duration <= 0) {
      throw new Error(t('video.error.duration'));
    }
    selectedVideoFile = file;
    videoFileInfo.textContent = `${file.name} · ${videoPreview.videoWidth} × ${videoPreview.videoHeight} · ${formatDuration(videoPreview.duration)} · ${formatSize(file.size)}`;
    videoPreviewWrap.classList.remove('hidden');
    videoError.classList.add('hidden');
    if (typeof MediaRecorder === 'undefined' || typeof videoPreview.captureStream !== 'function') {
      videoError.textContent = t('video.error.unsupported');
      videoError.classList.remove('hidden');
      return;
    }
    convertVideoButton.disabled = false;
    convertVideoButton.textContent = t('video.button.convert');
  } catch (error) {
    console.error(error);
    videoError.textContent = error.message || t('video.error.unreadable');
    videoError.classList.remove('hidden');
  }
});

convertVideoButton.addEventListener('click', async () => {
  if (!selectedVideoFile) return;
  convertVideoButton.disabled = true;
  videoError.classList.add('hidden');
  clearVideoDownload();
  videoProgressWrap.classList.remove('hidden');
  videoProgressBar.style.width = '0%';
  videoProgressText.textContent = '0%';
  videoStatus.textContent = t('video.status.preparing');

  let recorder;
  let updateProgress;
  let stopRecording;
  let sourceStream;
  try {
    videoPreview.pause();
    if (videoPreview.currentTime > 0) {
      await new Promise(resolve => {
        videoPreview.addEventListener('seeked', resolve, { once: true });
        videoPreview.currentTime = 0;
      });
    }
    sourceStream = videoPreview.captureStream();
    const hasAudio = sourceStream.getAudioTracks().length > 0;
    const codecOptions = hasAudio
      ? ['video/webm;codecs=vp8,opus', 'video/webm;codecs=vp9,opus']
      : ['video/webm;codecs=vp8', 'video/webm;codecs=vp9', 'video/webm'];
    const mimeType = codecOptions.find(type => {
      const decoderType = type.includes(';codecs=')
        ? type.replace(';codecs=', '; codecs="') + '"'
        : type;
      return MediaRecorder.isTypeSupported(type) && videoPreview.canPlayType(decoderType) !== '';
    });
    if (!mimeType) {
      throw new Error(hasAudio ? t('video.error.unsupportedAudio') : t('video.error.unsupportedWebm'));
    }
    recorder = new MediaRecorder(sourceStream, { mimeType });
    const chunks = [];
    const recordingFinished = new Promise((resolve, reject) => {
      recorder.addEventListener('dataavailable', event => {
        if (event.data.size) chunks.push(event.data);
      });
      recorder.addEventListener('stop', resolve, { once: true });
      recorder.addEventListener('error', event => reject(event.error || new Error(t('video.error.recording'))), { once: true });
    });

    updateProgress = () => {
      const percent = Math.min(99, Math.floor(videoPreview.currentTime / videoPreview.duration * 100));
      videoProgressBar.style.width = `${percent}%`;
      videoProgressText.textContent = `${percent}%`;
    };
    videoPreview.addEventListener('timeupdate', updateProgress);
    videoStatus.textContent = t('video.status.converting');
    recorder.start();

    stopRecording = () => {
      if (recorder.state === 'recording') recorder.stop();
    };
    videoPreview.addEventListener('ended', stopRecording, { once: true });
    await videoPreview.play();
    await recordingFinished;
    if (!chunks.length) throw new Error(t('video.error.noData'));

    const blob = new Blob(chunks, { type: recorder.mimeType || 'video/webm' });
    const baseName = selectedVideoFile.name.replace(/\.[^.]+$/, '');
    videoDownloadUrl = URL.createObjectURL(blob);
    videoDownload.href = videoDownloadUrl;
    videoDownload.download = `${baseName}.webm`;
    videoDownload.textContent = t('video.download');
    videoDownload.classList.remove('hidden');
    videoProgressBar.style.width = '100%';
    videoProgressText.textContent = '100%';
    videoStatus.textContent = t('video.status.success', { size: formatSize(blob.size) });
  } catch (error) {
    console.error(error);
    videoError.textContent = error.message || t('video.error.conversion');
    videoError.classList.remove('hidden');
  } finally {
    if (updateProgress) videoPreview.removeEventListener('timeupdate', updateProgress);
    if (stopRecording) videoPreview.removeEventListener('ended', stopRecording);
    if (recorder && recorder.state === 'recording') recorder.stop();
    if (sourceStream) sourceStream.getTracks().forEach(track => track.stop());
    videoPreview.pause();
    convertVideoButton.disabled = false;
  }
});