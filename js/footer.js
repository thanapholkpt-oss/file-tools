const footerMount = document.getElementById('site-footer-mount');
if (!footerMount) {
  throw new Error('The shared footer mount was not found.');
}

footerMount.outerHTML = `
  <footer class="border-t border-slate-200 bg-white">
    <div class="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-8 md:flex-row md:items-center md:justify-between">
      <div class="flex items-center gap-3">
        <img src="assets/everyday-tools.svg" alt="" aria-hidden="true" class="h-10 w-10">
        <div>
          <p class="font-bold text-slate-900">Everyday <span class="text-blue-600">Tools</span></p>
          <p data-i18n="footer.description" class="text-sm text-slate-500">เครื่องมือใช้ง่ายสำหรับทุกวัน</p>
        </div>
      </div>
      <div class="flex flex-col gap-3 md:items-end">
        <p data-i18n="footer.privacy" class="text-sm text-slate-500">ข้อมูลที่คุณกรอกและไฟล์ประมวลผลบนอุปกรณ์ของคุณ ไม่อัปโหลดหรือจัดเก็บบนเซิร์ฟเวอร์ของเรา ช่วยให้ข้อมูลเป็นส่วนตัว</p>
        <nav data-i18n-aria-label="footer.nav.aria" aria-label="ลิงก์เว็บไซต์" class="flex flex-wrap gap-x-4 gap-y-2 text-sm font-semibold text-slate-600">
          <a href="index.html" data-i18n="nav.home" class="hover:text-blue-700">หน้าแรก</a>
          <a href="files.html" data-i18n="nav.files" class="hover:text-blue-700">แปลงไฟล์</a>
          <a href="calculators.html" data-i18n="nav.calculators" class="hover:text-blue-700">คำนวณ</a>
          <a href="health.html" data-i18n="nav.health" class="hover:text-blue-700">สุขภาพ</a>
          <a href="finance.html" data-i18n="nav.finance" class="hover:text-blue-700">การเงิน</a>
          <a href="contact.html" data-i18n="footer.contactLink" class="hover:text-blue-700">ติดต่อเรา</a>
          <a href="privacy.html" data-i18n="footer.privacyLink" class="hover:text-blue-700">นโยบายความเป็นส่วนตัว</a>
        </nav>
      </div>
    </div>
  </footer>
`;
