export const UNITS = [
  { name: 'إنشاء ميكانيكي', c: '#1b4fa8', d: '#123a80' },
  { name: 'نقل وتحويل الحركة', c: '#c4520a', d: '#963c04' },
  { name: 'مقاومة المواد', c: '#a81f3d', d: '#7f142c' },
  { name: 'الآليات', c: '#0b7a75', d: '#075955' },
  { name: 'تحضير الإنتاج', c: '#5a3a9e', d: '#42297a' },
];
export const strip = s => s.replace(/[\u064B-\u0652\u0670]/g, '').replace(/ٱ/g, 'ا');
