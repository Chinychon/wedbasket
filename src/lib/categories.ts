import { packagesFor } from "./catalog";

export const PAGES = {
  church: {
    en: ["Church weddings", "No church fee has been copied from a parish or diocese page yet. WedBasket will not guess a donation or a hall charge."],
    zh: ["教堂婚礼", "还没有从堂区或教区页面抄到费用。我们不会估计奉献金或礼堂收费。"],
  },
  rom: {
    en: ["ROM and solemnisation", "A hotel solemnisation price is listed only when the venue prints one. Civil registry fees are not on file yet."],
    zh: ["注册与证婚", "只有场地自己印出的证婚价格才会列出。民事登记处的收费还没有入档。"],
  },
  "tea-ceremony": {
    en: ["Tea ceremony and gatekeeping", "No tea-ceremony package or gatekeeping set has a filed price yet."],
    zh: ["敬茶与拦门", "敬茶或拦门配套还没有已核实的价格。"],
  },
  "guo-da-li": {
    en: ["Guo da li", "Betrothal gift sets are a later category. Nothing is priced here yet."],
    zh: ["过大礼", "聘礼礼篮是后面的类别。这里还没有价格。"],
  },
  cars: {
    en: ["Wedding cars", "No car-hire sheet has been filed."],
    zh: ["婚车", "还没有收录租车价目。"],
  },
  gowns: {
    en: ["Gowns", "Gown hire that is bundled into a photo package stays on that studio’s page. Standalone gown shops are not priced yet."],
    zh: ["礼服", "含在摄影配套里的礼服仍写在摄影室页面。独立礼服店还没有标价。"],
  },
  planners: {
    en: ["Planners and musicians", "Christian planners and musicians are planned. No fee schedule has been filed."],
    zh: ["策划与乐手", "基督教婚礼策划和乐手在计划中。还没有收录收费表。"],
  },
} as const;

export const CATEGORY_SLUGS = Object.keys(PAGES) as (keyof typeof PAGES)[];

export function romPackages() {
  return packagesFor("le-meridien-kuala-lumpur").filter((pkg) => pkg.tags.includes("rom"));
}

/** Only categories with something priced belong in search results and the sitemap. */
export function categoryIndexable(slug: string): boolean {
  return slug === "rom" && romPackages().length > 0;
}
