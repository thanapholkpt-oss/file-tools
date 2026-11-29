const headerMount = document.getElementById('site-header-mount');
if (!headerMount) {
  throw new Error('The shared header mount was not found.');
}

headerMount.outerHTML = `
  <header class="border-b border-slate-200 bg-white">
    <div class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-4">
      <a href="index.html" class="flex items-center gap-3 font-bold text-slate-900">
        <img src="assets/everyday-tools.svg" alt="" aria-hidden="true" class="h-10 w-10">
        <span>Everyday <span class="text-blue-600">Tools</span></span>
      </a>
      <div class="relative ml-auto">
        <button id="settingsToggle" type="button" aria-controls="settingsPanel" aria-expanded="false" class="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100">
          <svg aria-hidden="true" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z" />
            <path stroke-linecap="round" stroke-linejoin="round" d="m19.4 15 .1.1a1.7 1.7 0 1 1-2.4 2.4l-.1-.1a1.7 1.7 0 0 0-2.9 1.2v.2a1.7 1.7 0 1 1-3.4 0v-.2a1.7 1.7 0 0 0-2.9-1.2l-.1.1a1.7 1.7 0 1 1-2.4-2.4l.1-.1a1.7 1.7 0 0 0-1.2-2.9H4a1.7 1.7 0 1 1 0-3.4h.2a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a1.7 1.7 0 1 1 2.4-2.4l.1.1a1.7 1.7 0 0 0 2.9-1.2V4a1.7 1.7 0 1 1 3.4 0v.2a1.7 1.7 0 0 0 2.9 1.2l.1-.1a1.7 1.7 0 1 1 2.4 2.4l-.1.1a1.7 1.7 0 0 0 1.2 2.9h.2a1.7 1.7 0 1 1 0 3.4h-.2a1.7 1.7 0 0 0-1.2 2.9Z" />
          </svg>
          <span data-i18n="common.settings">ตั้งค่า</span>
          <svg aria-hidden="true" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M5.22 7.47a.75.75 0 0 1 1.06 0L10 11.19l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 8.53a.75.75 0 0 1 0-1.06Z" clip-rule="evenodd" />
          </svg>
        </button>
        <div id="settingsPanel" hidden class="absolute right-0 top-full z-50 mt-2 w-64 max-w-[calc(100vw-2.5rem)] rounded-xl border border-slate-200 bg-white p-4 shadow-xl">
          <div class="flex flex-col gap-3">
            <div class="flex flex-col gap-1">
              <label class="text-xs font-semibold text-slate-500" for="languageSelect" data-i18n="common.chooseLanguage">เลือกภาษา</label>
              <select id="languageSelect" data-i18n-aria-label="common.chooseLanguage" class="w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-sm font-semibold text-slate-700">
                <option value="th">ไทย</option>
                <option value="en">English</option>
              </select>
            </div>
            <div class="flex flex-col gap-1">
              <label class="text-xs font-semibold text-slate-500" for="themeSelect" data-i18n="common.chooseTheme">เลือกธีม</label>
              <select id="themeSelect" data-i18n-aria-label="common.chooseTheme" class="w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-sm font-semibold text-slate-700">
                <option value="system" data-i18n="theme.system">ตามระบบ</option>
                <option value="light" data-i18n="theme.light">สว่าง</option>
                <option value="dark" data-i18n="theme.dark">มืด</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
    <nav data-i18n-aria-label="nav.aria" aria-label="เมนูหมวดหมู่เครื่องมือ" class="mx-auto max-w-6xl overflow-x-auto px-5">
      <div class="flex min-w-max border-t border-slate-100">
        <a href="index.html" data-i18n="nav.home" class="border-b-2 border-transparent px-4 py-3 text-sm font-semibold text-slate-500 transition hover:text-blue-700">หน้าแรก</a>
        <a href="files.html" data-i18n="nav.files" class="border-b-2 border-transparent px-4 py-3 text-sm font-semibold text-slate-500 transition hover:text-blue-700">แปลงไฟล์</a>
        <a href="calculators.html" data-i18n="nav.calculators" class="border-b-2 border-transparent px-4 py-3 text-sm font-semibold text-slate-500 transition hover:text-amber-700">คำนวณ</a>
        <a href="health.html" data-i18n="nav.health" class="border-b-2 border-transparent px-4 py-3 text-sm font-semibold text-slate-500 transition hover:text-emerald-700">สุขภาพ</a>
        <a href="finance.html" data-i18n="nav.finance" class="border-b-2 border-transparent px-4 py-3 text-sm font-semibold text-slate-500 transition hover:text-violet-700">การเงิน</a>
        <a href="text-tools.html" data-i18n="nav.text" class="border-b-2 border-transparent px-4 py-3 text-sm font-semibold text-slate-500 transition hover:text-cyan-700">ข้อความ</a>
        <a href="password-generator.html" data-i18n="nav.security" class="border-b-2 border-transparent px-4 py-3 text-sm font-semibold text-slate-500 transition hover:text-rose-700">ความปลอดภัย</a>
      </div>
    </nav>
  </header>
`;

const settingsToggle = document.getElementById('settingsToggle');
const settingsPanel = document.getElementById('settingsPanel');
const settingsLanguageSelect = document.getElementById('languageSelect');
const closeSettings = () => {
  settingsPanel.hidden = true;
  settingsToggle.setAttribute('aria-expanded', 'false');
};

settingsToggle.addEventListener('click', () => {
  const isOpening = settingsPanel.hidden;
  settingsPanel.hidden = !isOpening;
  settingsToggle.setAttribute('aria-expanded', String(isOpening));
  if (isOpening) settingsLanguageSelect.focus();
});

document.addEventListener('click', event => {
  if (!settingsPanel.contains(event.target) && !settingsToggle.contains(event.target)) {
    closeSettings();
  }
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !settingsPanel.hidden) {
    closeSettings();
    settingsToggle.focus();
  }
});

const currentPage = window.location.pathname.split('/').pop() || 'index.html';
const activePageByRoute = {
  'index.html': 'index.html',
  'files.html': 'files.html',
  'pdf.html': 'files.html',
  'image.html': 'files.html',
  'image-compressor.html': 'files.html',
  'video.html': 'files.html',
  'calculators.html': 'calculators.html',
  'basic-calculator.html': 'calculators.html',
  'unit-converter.html': 'calculators.html',
  'health.html': 'health.html',
  'bmi-calculator.html': 'health.html',
  'fluid-estimator.html': 'health.html',
  'finance.html': 'finance.html',
  'savings-calculator.html': 'finance.html',
  'loan-calculator.html': 'finance.html',
  'text-tools.html': 'text-tools.html',
  'password-generator.html': 'password-generator.html'
};
const activeHref = activePageByRoute[currentPage];

if (activeHref) {
  const activeLink = document.querySelector(`body > header nav a[href="${activeHref}"]`);
  const activeClasses = {
    'index.html': 'border-blue-600 text-blue-700',
    'files.html': 'border-blue-600 text-blue-700',
    'calculators.html': 'border-amber-600 text-amber-700',
    'health.html': 'border-emerald-600 text-emerald-700',
    'finance.html': 'border-violet-600 text-violet-700',
    'text-tools.html': 'border-cyan-700 text-cyan-800',
    'password-generator.html': 'border-rose-600 text-rose-700'
  };
  if (activeLink) {
    activeLink.setAttribute('aria-current', 'page');
    activeLink.className = `border-b-2 px-4 py-3 text-sm font-bold ${activeClasses[activeHref]}`;
  }
}
