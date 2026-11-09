import type { AppLanguage, TranslationKey } from "@/constants/translations";

type T = (key: TranslationKey) => string;

// locale ของวันที่ตามภาษาที่เลือก (เดิมตั้งตายตัวเป็น lo-LA)
const DATE_LOCALES: Record<AppLanguage, string> = {
  lo: "lo-LA",
  th: "th-TH",
  en: "en-US",
  vi: "vi-VN",
};

export function dateLocale(language: AppLanguage): string {
  return DATE_LOCALES[language];
}

// เวลาที่ผ่านมาแบบหยาบ (วัน/เดือน/ปี) ใช้กับการ์ดงานวิจัย แจ้งเตือน คอมเมนต์งานวิจัย
// รวมจากฟังก์ชัน relativeTime ที่เคยซ้ำกัน 5 ที่ (เดิมเป็นภาษาลาวอย่างเดียว)
export function formatRelativeDays(dateStr: string | null, t: T): string {
  if (!dateStr) return "";
  const diff = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diff / 86400000);
  if (days <= 0) return t("today");
  if (days < 30) return `${days} ${t(days === 1 ? "time_day" : "time_days")}`;
  const months = Math.floor(days / 30);
  if (months < 12) {
    return `${months} ${t(months === 1 ? "time_month" : "time_months")}`;
  }
  const years = Math.floor(months / 12);
  return `${years} ${t(years === 1 ? "time_year" : "time_years")}`;
}

// เวลาที่ผ่านมาแบบละเอียดถึงนาที/ชั่วโมง ใช้กับคอมเมนต์บล็อก (ย้ายมาจาก timeAgo ใน blog/[slug].tsx)
export function formatTimeAgo(dateStr: string, t: T, language: AppLanguage): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return t("time_just_now");
  if (mins < 60) return `${mins} ${t("time_min")}`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} ${t(hrs === 1 ? "time_hour" : "time_hours")}`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days} ${t(days === 1 ? "time_day" : "time_days")}`;
  return new Date(dateStr).toLocaleDateString(dateLocale(language));
}
