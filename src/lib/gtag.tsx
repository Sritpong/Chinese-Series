// lib/gtag.js
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

// ตรวจสอบว่าเปิดใช้ GA หรือไม่
export const isEnableGA = !!GA_ID;

// ส่ง event pageview
export const pageview = (url: string) => {
  if (!isEnableGA) return;
  window.gtag('config', GA_ID, {
    page_path: url,
  });
};

// ส่ง event custom
export const event = ({ action, category, label, value }: any) => {
  if (!isEnableGA) return;
  window.gtag('event', action, {
    event_category: category,
    event_label: label,
    value: value,
  });
};
