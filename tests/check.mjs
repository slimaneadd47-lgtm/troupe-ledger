// فحص آلي سريع: بنية الصفحة، صياغة الجافاسكربت، ملفات المكتبات والخطوط
import fs from 'node:fs'; import { execSync } from 'node:child_process';
let bad = 0; const fail = (m) => { console.error('✗ ' + m); bad++; };
const html = fs.readFileSync('web/index.html', 'utf8');
const m = html.match(/id="appsrc">([\s\S]*?)<\/script>/); if (!m) fail('appsrc غير موجود');
else { fs.writeFileSync('/tmp/app_check.js', m[1]); try { execSync('node --check /tmp/app_check.js', { stdio: 'pipe' }); console.log('✓ جافاسكربت التطبيق سليم'); } catch (e) { fail('خطأ صياغة في التطبيق: ' + e.stderr); } }
fs.copyFileSync('supabase/functions/api/index.ts', '/tmp/idx_check.mts');
try { execSync('node --experimental-strip-types --check /tmp/idx_check.mts', { stdio: 'pipe' }); console.log('✓ دالة الخادم سليمة'); } catch (e) { fail('خطأ صياغة في الخادم: ' + e.stderr); }
for (const f of ['web/vendor/supabase.js', 'web/vendor/xlsx.full.min.js', 'web/vendor/html2canvas.min.js', 'web/vendor/jspdf.umd.min.js', 'web/fonts/fonts.css', 'web/sw.js', 'web/manifest.webmanifest']) if (!fs.existsSync(f)) fail('ملف مفقود: ' + f);
if (/https:\/\/(fonts\.googleapis|cdn\.jsdelivr|cdnjs)/.test(html)) fail('اعتماد على موقع خارجي');
if (/OWNER_KEY\s*[:=]\s*['"][0-9a-f]{16,}/.test(html + fs.readFileSync('web/config.js', 'utf8'))) fail('سر ظاهر في الواجهة');
process.exit(bad ? 1 : 0);
