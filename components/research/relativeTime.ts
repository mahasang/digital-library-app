// แปลงวันที่เป็น "กี่วัน/เดือน/ปีที่แล้ว" แบบลาว (ย้ายมาจาก app/research/[slug].tsx ไม่เปลี่ยนโค้ด)
export function relativeTime(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diff / 86400000);
  if (days <= 0) return "ມື້ນີ້";
  if (days < 30) return `${days} ວັນ`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months} ເດືອນ`;
  return `${Math.floor(months / 12)} ປີ`;
}
