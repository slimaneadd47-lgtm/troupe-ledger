/**
 * تصدير كل بيانات «دفتر الفرقة» من Google Sheets إلى ملف JSON واحد.
 * الخطوات:
 *  1) افتح مشروع Apps Script الحالي (نفس المشروع الذي فيه Code.gs).
 *  2) أضف ملفًا جديدًا (ملف ← جديد ← نص برمجي) والصق هذا المحتوى فيه، ثم احفظ.
 *  3) اختر الدالة exportAllData من القائمة العلوية واضغط «تشغيل» ووافق على أذونات Drive.
 *  4) من «سجل التنفيذ» انسخ رابط الملف، ونزّله إلى جهازك.
 *  5) افتح صفحة owner.html في المنصة الجديدة وارفع الملف هناك.
 * الدالة لا تغيّر أي بيانات في Sheets.
 */
function exportAllData() {
  var cols = DATA_COLS.concat(['users', 'settings', 'chat', 'cimg', 'cgrp']);
  var out = {}, report = [];
  cols.forEach(function (c) {
    var list = readSheet_(c);
    out[c] = list;
    report.push(c + ': ' + list.length);
  });
  var name = 'troupe-export-' + Utilities.formatDate(new Date(), 'Africa/Algiers', 'yyyy-MM-dd-HHmm') + '.json';
  var f = DriveApp.createFile(name, JSON.stringify(out), 'application/json');
  Logger.log('عدد السجلات في كل قسم:\n' + report.join('\n'));
  Logger.log('الملف: ' + f.getUrl());
  return f.getUrl();
}
