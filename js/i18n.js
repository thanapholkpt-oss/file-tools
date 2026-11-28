const messages = {
  th: {
    'page.home.title': 'File Tools - เครื่องมือแปลงไฟล์ออนไลน์',
    'page.pdf.title': 'แปลง PDF - File Tools',
    'page.image.title': 'แปลงภาพ - File Tools',
    'page.video.title': 'แปลงวิดีโอ - File Tools',
    'common.privacy': 'ประมวลผลในเครื่อง · ไฟล์ไม่ถูกอัปโหลด',
    'common.chooseLanguage': 'เลือกภาษา',
    'common.chooseTheme': 'เลือกธีม',
    'theme.system': 'ตามระบบ',
    'theme.light': 'สว่าง',
    'theme.dark': 'มืด',
    'nav.aria': 'แท็บเครื่องมือแปลงไฟล์',
    'home.tools.aria': 'เลือกประเภทเครื่องมือแปลงไฟล์',
    'nav.home': 'หน้าแรก',
    'nav.pdf': 'แปลง PDF',
    'nav.image': 'แปลงภาพ',
    'nav.video': 'แปลงวิดีโอ',
    'home.kicker': 'เครื่องมือฟรี ใช้งานง่าย',
    'home.title': 'คุณต้องการแปลงไฟล์อะไร?',
    'home.description': 'เลือกเครื่องมือที่ต้องการเพื่อเริ่มต้น ไฟล์ของคุณประมวลผลในเบราว์เซอร์',
    'home.pdf.title': 'แปลงไฟล์ PDF',
    'home.pdf.description': 'แปลง PDF เป็นภาพ PNG/JPG หรือดึงข้อความเป็น TXT/DOC ได้ในไม่กี่ขั้นตอน',
    'home.pdf.formats': 'รองรับผลลัพธ์: PNG · JPG · TXT · DOC',
    'home.pdf.open': 'เปิดเครื่องมือ PDF',
    'home.image.title': 'แปลงไฟล์ภาพ',
    'home.image.description': 'แปลงรูปภาพเป็น JPG, PNG หรือ TIFF ด้วยเครื่องมือในเบราว์เซอร์',
    'home.image.formats': 'รูปแบบ: JPG · PNG · TIFF',
    'home.image.open': 'เปิดเครื่องมือภาพ',
    'home.video.title': 'แปลงไฟล์วิดีโอ',
    'home.video.description': 'แปลงวิดีโอเป็น WebM ในเบราว์เซอร์ พร้อมเสียงเมื่ออุปกรณ์รองรับ',
    'home.video.formats': 'รูปแบบผลลัพธ์: WEBM',
    'home.video.open': 'เปิดเครื่องมือวิดีโอ',
    'pdf.title': 'แปลง PDF เป็นไฟล์รูปภาพหรือข้อความ',
    'pdf.subtitle': 'เลือกไฟล์ PDF แล้วเลือกประเภทไฟล์ที่ต้องการ',
    'pdf.upload.drag': 'ลากไฟล์ PDF มาวางที่นี่',
    'pdf.upload.choose': 'หรือคลิกเพื่อเลือกไฟล์ · สูงสุด 50 MB',
    'pdf.help.title': 'วิธีแปลงไฟล์ PDF',
    'pdf.help.step1': 'เลือกไฟล์ PDF หรือลากไฟล์มาวางในกรอบด้านบน รองรับไฟล์ขนาดไม่เกิน 50 MB',
    'pdf.help.step2': 'เลือกรูปแบบผลลัพธ์ที่ต้องการ: PNG หรือ JPG สำหรับรูปภาพ หรือ TXT และ DOC สำหรับข้อความ',
    'pdf.help.step3': 'กดปุ่มแปลงไฟล์ แล้วดาวน์โหลดผลลัพธ์เมื่อการประมวลผลเสร็จสิ้น',
    'pdf.help.noteTitle': 'ข้อควรรู้ก่อนใช้งาน',
    'pdf.help.noteImages': 'การแปลงรูปภาพจะรวมทุกหน้าไว้ในไฟล์ ZIP ส่วน TXT และ DOC จะดึงเฉพาะข้อความที่เลือกคัดลอกได้ใน PDF จึงไม่รองรับการอ่านข้อความจากเอกสารที่เป็นภาพสแกน และอาจไม่คงรูปแบบเดิมของเอกสาร',
    'pdf.help.notePrivacy': 'ไฟล์ PDF ถูกประมวลผลภายในเบราว์เซอร์ของคุณและไม่ถูกอัปโหลดมายังเซิร์ฟเวอร์ของเว็บไซต์ หากเป็นเอกสารสำคัญ โปรดตรวจสอบผลลัพธ์ก่อนนำไปใช้งาน',
    'pdf.preview': 'ตัวอย่างหน้าแรก',
    'pdf.remove': 'ลบไฟล์',
    'pdf.output.title': 'เลือกประเภทไฟล์ที่ต้องการ',
    'pdf.format.png': 'ภาพ PNG',
    'pdf.format.png.detail': 'คมชัด และรองรับความโปร่งใส',
    'pdf.format.jpeg': 'ภาพ JPG',
    'pdf.format.jpeg.detail': 'ขนาดไฟล์เล็กกว่า ใช้งานทั่วไป',
    'pdf.format.txt': 'ข้อความ TXT',
    'pdf.format.txt.detail': 'ดึงข้อความทั้งหมดจาก PDF',
    'pdf.format.doc': 'เอกสาร Word',
    'pdf.format.doc.detail': 'ข้อความรูปแบบไฟล์ .doc',
    'pdf.button.choose': 'เลือกไฟล์ PDF ก่อน',
    'pdf.button.reading': 'กำลังอ่านไฟล์...',
    'pdf.button.convert': 'แปลงไฟล์',
    'pdf.button.processing': 'กำลังประมวลผล...',
    'pdf.pages': 'หน้า',
    'pdf.page': 'หน้า',
    'pdf.error.onlyPdf': 'กรุณาเลือกไฟล์ PDF เท่านั้น',
    'pdf.error.tooLarge': 'ไฟล์มีขนาดเกิน 50 MB',
    'pdf.error.unreadable': 'ไม่สามารถอ่านไฟล์ PDF นี้ได้',
    'pdf.error.conversion': 'เกิดข้อผิดพลาดระหว่างแปลงไฟล์',
    'pdf.progress.convertPage': 'กำลังแปลงหน้า {current}/{total}',
    'pdf.progress.readPage': 'กำลังอ่านหน้า {current}/{total}',
    'pdf.progress.zip': 'กำลังบีบอัดไฟล์...',
    'pdf.progress.done': 'แปลงไฟล์เสร็จสมบูรณ์',
    'pdf.download': 'ดาวน์โหลดไฟล์',
    'image.title': 'แปลงไฟล์ภาพ',
    'image.subtitle': 'แปลง JPG, PNG หรือ TIFF เป็นรูปแบบที่ต้องการ',
    'image.upload': 'เลือกไฟล์ภาพเพื่อเริ่มต้น',
    'image.upload.limit': 'JPG, PNG หรือ TIFF · สูงสุด 50 MB',
    'image.help.title': 'วิธีใช้เครื่องมือแปลงภาพ',
    'image.help.description': 'เลือกภาพ JPG, PNG หรือ TIFF ขนาดไม่เกิน 50 MB จากอุปกรณ์ของคุณ จากนั้นเลือกรูปแบบผลลัพธ์แล้วกดแปลงเพื่อดาวน์โหลด ภาพจะประมวลผลในเบราว์เซอร์ของคุณและไม่ถูกอัปโหลดไปยังเซิร์ฟเวอร์ สำหรับไฟล์ TIFF หลายหน้า ระบบจะแปลงเฉพาะหน้าแรก',
    'image.output': 'แปลงเป็น',
    'image.tiff.note': 'รูปแบบ TIFF ใช้ตัวถอดรหัสในเบราว์เซอร์ หากเป็น TIFF หลายหน้า ระบบจะแปลงเฉพาะหน้าแรก',
    'image.button.choose': 'เลือกภาพก่อน',
    'image.button.convert': 'แปลงภาพ',
    'image.status.reading': 'กำลังอ่านภาพ...',
    'image.status.ready': 'ภาพพร้อมแปลง',
    'image.status.converting': 'กำลังแปลงภาพ...',
    'image.status.success': 'แปลงสำเร็จ · {size}',
    'image.error.tooLarge': 'ไฟล์มีขนาดเกิน 50 MB',
    'image.error.type': 'รองรับเฉพาะไฟล์ JPG, PNG และ TIFF',
    'image.error.decode': 'ไม่สามารถเปิดไฟล์ภาพนี้ได้',
    'image.error.conversion': 'เกิดข้อผิดพลาดระหว่างแปลงภาพ',
    'image.error.tiff': 'ไม่พบข้อมูลภาพในไฟล์ TIFF',
    'image.error.dimensions': 'ภาพมีขนาดใหญ่เกินกว่าจะประมวลผลได้',
    'image.error.canvas': 'เบราว์เซอร์ไม่สามารถสร้างไฟล์ภาพได้',
    'image.download': 'ดาวน์โหลดภาพ',
    'video.title': 'แปลงไฟล์วิดีโอเป็น WebM',
    'video.subtitle': 'ประมวลผลในเบราว์เซอร์ ไม่ต้องอัปโหลดไฟล์',
    'video.upload': 'เลือกไฟล์วิดีโอ',
    'video.upload.limit': 'รองรับไฟล์ที่เบราว์เซอร์เล่นได้ · สูงสุด 200 MB',
    'video.note.title': 'รูปแบบผลลัพธ์: WebM',
    'video.note.description': 'วิดีโอจะถูกเล่นและเข้ารหัสใหม่แบบเรียลไทม์ อาจใช้เวลาเท่ากับความยาววิดีโอ และต้องเปิดหน้านี้ไว้จนกว่าจะเสร็จ',
    'video.button.choose': 'เลือกวิดีโอก่อน',
    'video.button.convert': 'แปลงเป็น WebM',
    'video.status.preparing': 'กำลังเตรียมวิดีโอ...',
    'video.status.converting': 'กำลังแปลงวิดีโอ... กรุณาเปิดหน้านี้ไว้',
    'video.status.success': 'แปลงสำเร็จ · {size}',
    'video.error.tooLarge': 'ไฟล์มีขนาดเกิน 200 MB',
    'video.error.type': 'กรุณาเลือกไฟล์วิดีโอ',
    'video.error.unreadable': 'เบราว์เซอร์อ่านไฟล์นี้ไม่ได้',
    'video.error.duration': 'ไม่สามารถอ่านความยาวของวิดีโอนี้ได้',
    'video.error.unsupported': 'เบราว์เซอร์นี้ไม่รองรับการแปลงวิดีโอ กรุณาใช้ Chrome หรือ Edge รุ่นใหม่',
    'video.error.unsupportedAudio': 'เบราว์เซอร์นี้ไม่รองรับการเข้ารหัส WebM พร้อมเสียง กรุณาใช้ Chrome หรือ Edge รุ่นใหม่',
    'video.error.unsupportedWebm': 'เบราว์เซอร์นี้ไม่รองรับการสร้างไฟล์ WebM กรุณาใช้ Chrome หรือ Edge รุ่นใหม่',
    'video.error.noData': 'ไม่ได้รับข้อมูลวิดีโอจากเบราว์เซอร์',
    'video.error.recording': 'การบันทึกวิดีโอล้มเหลว',
    'video.error.conversion': 'เกิดข้อผิดพลาดระหว่างแปลงวิดีโอ',
    'video.download': 'ดาวน์โหลดวิดีโอ'
  },
  en: {
    'page.home.title': 'File Tools - Online File Converter',
    'page.pdf.title': 'PDF Converter - File Tools',
    'page.image.title': 'Image Converter - File Tools',
    'page.video.title': 'Video Converter - File Tools',
    'common.privacy': 'Processed on your device · Files are not uploaded',
    'common.chooseLanguage': 'Choose language',
    'common.chooseTheme': 'Choose theme',
    'theme.system': 'System',
    'theme.light': 'Light',
    'theme.dark': 'Dark',
    'nav.aria': 'File conversion tools',
    'home.tools.aria': 'Choose a file conversion tool',
    'nav.home': 'Home',
    'nav.pdf': 'Convert PDF',
    'nav.image': 'Convert image',
    'nav.video': 'Convert video',
    'home.kicker': 'Free, easy-to-use tools',
    'home.title': 'What would you like to convert?',
    'home.description': 'Choose a tool to get started. Your files are processed in your browser.',
    'home.pdf.title': 'Convert PDF files',
    'home.pdf.description': 'Convert PDFs to PNG/JPG images or extract text as TXT/DOC in a few steps.',
    'home.pdf.formats': 'Output formats: PNG · JPG · TXT · DOC',
    'home.pdf.open': 'Open PDF tool',
    'home.image.title': 'Convert image files',
    'home.image.description': 'Convert images to JPG, PNG, or TIFF in your browser.',
    'home.image.formats': 'Formats: JPG · PNG · TIFF',
    'home.image.open': 'Open image tool',
    'home.video.title': 'Convert video files',
    'home.video.description': 'Convert videos to WebM in your browser, with audio when supported.',
    'home.video.formats': 'Output format: WEBM',
    'home.video.open': 'Open video tool',
    'pdf.title': 'Convert PDF to images or text',
    'pdf.subtitle': 'Choose a PDF file, then select an output format.',
    'pdf.upload.drag': 'Drop a PDF file here',
    'pdf.upload.choose': 'Or click to choose a file · Up to 50 MB',
    'pdf.help.title': 'How to convert a PDF',
    'pdf.help.step1': 'Choose a PDF file or drop it in the box above. Files up to 50 MB are supported.',
    'pdf.help.step2': 'Choose an output format: PNG or JPG for images, or TXT and DOC for text.',
    'pdf.help.step3': 'Click Convert, then download the result when processing is complete.',
    'pdf.help.noteTitle': 'Things to know',
    'pdf.help.noteImages': 'Images from all pages are packaged in a ZIP file. TXT and DOC extract selectable text only, so scanned documents are not supported and the original layout may not be preserved.',
    'pdf.help.notePrivacy': 'Your PDF is processed in your browser and is not uploaded to our server. Please review the result before using it, especially for important documents.',
    'pdf.preview': 'First-page preview',
    'pdf.remove': 'Remove file',
    'pdf.output.title': 'Choose an output format',
    'pdf.format.png': 'PNG image',
    'pdf.format.png.detail': 'High quality with transparency support',
    'pdf.format.jpeg': 'JPG image',
    'pdf.format.jpeg.detail': 'Smaller file for general use',
    'pdf.format.txt': 'TXT text',
    'pdf.format.txt.detail': 'Extract all text from the PDF',
    'pdf.format.doc': 'Word document',
    'pdf.format.doc.detail': 'Text document in .doc format',
    'pdf.button.choose': 'Choose a PDF first',
    'pdf.button.reading': 'Reading file...',
    'pdf.button.convert': 'Convert file',
    'pdf.button.processing': 'Processing...',
    'pdf.pages': 'pages',
    'pdf.page': 'Page',
    'pdf.error.onlyPdf': 'Please choose a PDF file.',
    'pdf.error.tooLarge': 'The file exceeds 50 MB.',
    'pdf.error.unreadable': 'This PDF file could not be read.',
    'pdf.error.conversion': 'An error occurred while converting the file.',
    'pdf.progress.convertPage': 'Converting page {current}/{total}',
    'pdf.progress.readPage': 'Reading page {current}/{total}',
    'pdf.progress.zip': 'Creating ZIP file...',
    'pdf.progress.done': 'Conversion complete',
    'pdf.download': 'Download file',
    'image.title': 'Convert image files',
    'image.subtitle': 'Convert JPG, PNG, or TIFF to your preferred format.',
    'image.upload': 'Choose an image to get started',
    'image.upload.limit': 'JPG, PNG, or TIFF · Up to 50 MB',
    'image.help.title': 'How to use the image converter',
    'image.help.description': 'Choose a JPG, PNG, or TIFF image up to 50 MB, select an output format, then convert and download the result. Images are processed in your browser and are not uploaded to a server. For multi-page TIFF files, only the first page is converted.',
    'image.output': 'Convert to',
    'image.tiff.note': 'TIFF is decoded in your browser. For multi-page TIFF files, only the first page is converted.',
    'image.button.choose': 'Choose an image first',
    'image.button.convert': 'Convert image',
    'image.status.reading': 'Reading image...',
    'image.status.ready': 'Image is ready to convert',
    'image.status.converting': 'Converting image...',
    'image.status.success': 'Conversion complete · {size}',
    'image.error.tooLarge': 'The file exceeds 50 MB.',
    'image.error.type': 'Only JPG, PNG, and TIFF files are supported.',
    'image.error.decode': 'This image file could not be opened.',
    'image.error.conversion': 'An error occurred while converting the image.',
    'image.error.tiff': 'No image data was found in the TIFF file.',
    'image.error.dimensions': 'This image is too large to process.',
    'image.error.canvas': 'Your browser could not create the image file.',
    'image.download': 'Download image',
    'video.title': 'Convert video to WebM',
    'video.subtitle': 'Processed in your browser. No upload required.',
    'video.upload': 'Choose a video file',
    'video.upload.limit': 'Browser-playable video · Up to 200 MB',
    'video.note.title': 'Output format: WebM',
    'video.note.description': 'The video is played and re-encoded in real time. Processing may take as long as the video, so keep this page open.',
    'video.button.choose': 'Choose a video first',
    'video.button.convert': 'Convert to WebM',
    'video.status.preparing': 'Preparing video...',
    'video.status.converting': 'Converting video... Keep this page open.',
    'video.status.success': 'Conversion complete · {size}',
    'video.error.tooLarge': 'The file exceeds 200 MB.',
    'video.error.type': 'Please choose a video file.',
    'video.error.unreadable': 'This video could not be read by your browser.',
    'video.error.duration': 'Could not read the video duration.',
    'video.error.unsupported': 'Video conversion is not supported in this browser. Please use a recent version of Chrome or Edge.',
    'video.error.unsupportedAudio': 'This browser cannot encode WebM with audio. Please use a recent version of Chrome or Edge.',
    'video.error.unsupportedWebm': 'This browser cannot create WebM files. Please use a recent version of Chrome or Edge.',
    'video.error.noData': 'The browser did not provide any video data.',
    'video.error.recording': 'Video recording failed.',
    'video.error.conversion': 'An error occurred while converting the video.',
    'video.download': 'Download video'
  }
};

const language = new URLSearchParams(window.location.search).get('lang') === 'th' ? 'th' : 'en';
const t = (key, values = {}) => {
  let message = messages[language][key] || messages.th[key] || key;
  Object.entries(values).forEach(([name, value]) => {
    message = message.replaceAll(`{${name}}`, value);
  });
  return message;
};

document.documentElement.lang = language;
document.querySelectorAll('[data-i18n]').forEach(element => {
  const key = element.dataset.i18n;
  if (key.startsWith('page.')) document.title = t(key);
  else element.textContent = t(key);
});
document.querySelectorAll('[data-i18n-aria-label]').forEach(element => {
  element.setAttribute('aria-label', t(element.dataset.i18nAriaLabel));
});

const languageSelect = document.getElementById('languageSelect');
if (languageSelect) {
  languageSelect.value = language;
  languageSelect.addEventListener('change', () => {
    const url = new URL(window.location.href);
    url.searchParams.set('lang', languageSelect.value);
    window.location.href = url.href;
  });
}

document.querySelectorAll('a[href$=".html"]').forEach(link => {
  const url = new URL(link.getAttribute('href'), window.location.href);
  url.searchParams.set('lang', language);
  link.href = url.href;
});

const themeSelect = document.getElementById('themeSelect');
const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
let theme = localStorage.getItem('theme') || 'system';

const applyTheme = () => {
  const isDark = theme === 'dark' || (theme === 'system' && systemTheme.matches);
  document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
  document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
};

if (themeSelect) {
  themeSelect.value = theme;
  themeSelect.addEventListener('change', () => {
    theme = themeSelect.value;
    localStorage.setItem('theme', theme);
    applyTheme();
  });
}

systemTheme.addEventListener('change', () => {
  if (theme === 'system') applyTheme();
});
applyTheme();
