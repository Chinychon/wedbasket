export const SOURCE_NAMES: Record<string, string> = {
  "ickl-brochure-pdf": "InterContinental Kuala Lumpur Chinese wedding brochure 2026",
  "ickl-tao-pdf": "InterContinental Kuala Lumpur Tao intimate weddings 2026",
  "ickl-chinese-html": "InterContinental Kuala Lumpur Chinese wedding page",
  "crowne-plaza-klcc-pdf": "Crowne Plaza Kuala Lumpur City Centre 2026 wedding factsheet",
  "parkroyal-collection-kl-pdf": "PARKROYAL COLLECTION Kuala Lumpur Chinese wedding package 2027",
  "pullman-klcc-lunch-pdf": "Pullman Kuala Lumpur City Centre 2026 Chinese set wedding lunch",
  "pullman-klcc-eternity-pdf": "Pullman Kuala Lumpur City Centre 2026 Eternity Chinese set dinner",
  "pullman-klcc-everafter-pdf": "Pullman Kuala Lumpur City Centre 2026 EverAfter Chinese set dinner",
  "hxc-pudu-pdf": "Hao Xiang Chi ICC Pudu Sky Ballroom wedding package 2026",
  "eq-conservatory-chinese-pdf": "EQ Kuala Lumpur Conservatory Chinese wedding package",
  "eq-diamond-chinese-pdf": "EQ Kuala Lumpur Diamond Ballroom Chinese wedding package",
  "marriott-my-showcase-html": "Marriott Bonvoy Weddings Malaysia showcase",
  "sofitel-damansara-html": "Sofitel Kuala Lumpur Damansara weddings page",
  "one-world-html": "One World Hotel weddings page",
  "sunway-resort-html": "Sunway Resort Hotel weddings page",
  "grand-hyatt-kl-weddings-html": "Grand Hyatt Kuala Lumpur weddings page",
  "mandarin-oriental-kl-html": "Mandarin Oriental Kuala Lumpur celebrate page",
  "sorot-prewedding-html": "Sorot Studio pre-wedding and engagement photography page",
  "ketvondee-packages-html": "Ketvondee Studio packages page",
  "unplanned-prewedding-html": "Unplanned Moments pre-wedding 2026 page",
  "st-regis-kl-events-html": "The St. Regis Kuala Lumpur events page",
};

export function sourceName(id: string): string {
  return SOURCE_NAMES[id] ?? id;
}
