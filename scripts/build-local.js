// รัน build release บนเครื่อง (Android) โดยใช้ค่า Supabase ของระบบจริงจากไฟล์ .env
// - อ่านเฉพาะ .env (ไม่อ่าน .env.local) เพื่อไม่ให้ build ฝังที่อยู่ฐานข้อมูลในเครื่อง (127.0.0.1) ลงในแอปโดยไม่ตั้งใจ
// - .env ถูก git ละเว้นอยู่แล้ว จึงไม่ต้องเก็บ URL/คีย์ไว้ใน package.json
// ใช้: npm run build:local            (หรือ npm run build:local -- --device)
//      npm run build:local -- --dry-run   (แสดงเฉพาะชื่อตัวแปรที่พบ ไม่รัน build ไม่แสดงค่า)
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const REQUIRED = ['EXPO_PUBLIC_SUPABASE_URL', 'EXPO_PUBLIC_SUPABASE_ANON_KEY'];
// argv[1] = พาธของสคริปต์นี้ (โฟลเดอร์ scripts) → .env อยู่ชั้นบนหนึ่งระดับ
const envPath = path.join(path.dirname(process.argv[1]), '..', '.env');

if (!fs.existsSync(envPath)) {
  console.error('ไม่พบไฟล์ .env ที่โฟลเดอร์โปรเจกต์ (ต้องมี ' + REQUIRED.join(', ') + ')');
  process.exit(1);
}

const vars = {};
for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*(EXPO_PUBLIC_[A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m) vars[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
}

const missing = REQUIRED.filter((k) => !vars[k]);
if (missing.length > 0) {
  console.error('ใน .env ยังขาดตัวแปร: ' + missing.join(', '));
  process.exit(1);
}

const extraArgs = process.argv.slice(2);
if (extraArgs.includes('--dry-run')) {
  console.log('พบตัวแปรใน .env: ' + Object.keys(vars).join(', '));
  process.exit(0);
}

const result = spawnSync('npx', ['expo', 'run:android', '--variant', 'release', ...extraArgs], {
  stdio: 'inherit',
  shell: true,
  env: { ...process.env, ...vars },
});
process.exit(result.status === null ? 1 : result.status);
