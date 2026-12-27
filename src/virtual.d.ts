declare module 'virtual:catalog' {
  /** وحدة، ثم خانات سطر @lesson */
  export const L: [number, string, string, string, string, string, string, string][]
  /** ملف، عدد الأسئلة، مجموع النقاط، ثم خانات سطر @ex */
  export const E: [string, number, number, string, string, string, string, string, string, string, string][]
  export const F: [string, string][]
}
