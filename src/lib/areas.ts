export const AREAS: Record<string, { en: string; zh: string }> = {
  "kuala-lumpur": { en: "Kuala Lumpur", zh: "吉隆坡" },
  "petaling-jaya": { en: "Petaling Jaya", zh: "八打灵再也" },
  puchong: { en: "Puchong", zh: "蒲种" },
  putrajaya: { en: "Putrajaya", zh: "布城" },
  damansara: { en: "Damansara Heights", zh: "白沙罗高原" },
  sunway: { en: "Bandar Sunway", zh: "双威" },
  singapore: { en: "Singapore", zh: "新加坡" },
  "klang-valley": { en: "Klang Valley", zh: "巴生谷" },
  selangor: { en: "Selangor", zh: "雪兰莪" },
};

export function areaName(slug: string, locale: "en" | "zh"): string {
  return AREAS[slug]?.[locale] ?? slug;
}
