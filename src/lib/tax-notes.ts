import { fromEnglish } from "./localize";
import type { Locale } from "./types";

/**
 * Chinese for a package tax note. The stored note stays English.
 * Malay and any later language are looked up from that English string.
 */
export const taxNoteZh: Record<string, string> = {
  "6% SST added as its own line.": "6% SST 另列一行加上。",
  "All prices quoted are subject to an additional of 8% service tax.": "所有报价须另加 8% 服务税。",
  "Chauffeur has no SST (rates page).": "配司机的租车不收 SST（价目页）。",
  "Chauffeur has no SST (rates page: 'chauffeur, driver and bodyguard ... have none').": "配司机的租车不收 SST（价目页写明：专职司机、司机和保镖都不收 SST）。",
  "Chauffeur has no SST.": "配司机的租车不收 SST。",
  "Excluded: '+' price; brochure states prices 'are subject to 8% Sales & Service Tax (SST) and any prevailing Government Tax'.": "未含税：标为 '+' 的价格。手册写明须另加 8% 销售与服务税（SST）及任何现行政府税。",
  "Excluded: '++' price; brochure states 'Price is subject to a 10% service charge and 8% government tax.'": "未含税：标为 '++' 的价格。手册写明须另加 10% 服务费和 8% 政府税。",
  "Excluded: '++' price; brochure states prices 'are subject to 10% service charge and prevailing government taxes'.": "未含税：标为 '++' 的价格。手册写明须另加 10% 服务费及现行政府税。",
  "Excluded: brochure states 'All rates are subjected to 8% SST, unless stated otherwise.'": "未含税。手册写明所有价格须另加 8% SST，除非另有说明。",
  "Inclusive: brochure states the rate 'is inclusive of prevailing taxes' (nett)": "已含税。手册写明该价格已含现行税项（净价）。",
  "Inclusive: page states 'All prices are inclusive of prevailing taxes.' (nett)": "已含税。页面写明所有价格已含现行税项（净价）。",
  "Inclusive: published as 'NETT'.": "已含税：原文印作 NETT。",
  "Inclusive: published as 'nett'": "已含税：原文印作 nett。",
  "Inclusive: published as 'nett'.": "已含税：原文印作 nett。",
  "Prices quoted are exclusive of 8% Sales & Service Tax and any prevailing Government Tax.": "所报价格不含 8% 销售与服务税，以及任何现行政府税。",
  "Printed as MYR 1,388++. The page does not define the two pluses.": "原文印为 MYR 1,388++。这一页没有写明这两个加号各代表什么。",
  "Printed as MYR 2,688++. The page does not define the two pluses.": "原文印为 MYR 2,688++。这一页没有写明这两个加号各代表什么。",
  "Printed as MYR 2,788.00++.": "原文印为 MYR 2,788.00++。",
  "Printed as MYR 2,888+. The page does not define the plus.": "原文印为 MYR 2,888+。这一页没有写明这个加号代表什么。",
  "Printed as MYR 290.00+ per person.": "原文印为 MYR 290.00+，按每人计。",
  "Printed as nett. The hotel page also says prices are inclusive of prevailing taxes.": "按净价印出。酒店页面还写明价格已含现行税项。",
  "Rate is quoted in Malaysian Ringgit (MYR) and subject to 8% prevailing government tax.": "报价以马来西亚令吉（MYR）计算，须缴 8% 现行政府税。",
  "Rate quoted is in Ringgit Malaysia and subject to prevailing government taxes.": "报价以马来西亚令吉计算，须缴现行政府税。",
  "Self-drive has 6% SST added; chauffeur has none (rates page).": "自驾另加 6% SST；配司机的租车不收 SST（价目页）。",
  "Self-drive rental has 6% SST added as its own line (rates page).": "自驾租车的 6% SST 另列一行（价目页）。",
  "The above package price includes Sales and Services Tax. (SST)": "上述配套价格已含销售与服务税（SST）。",
  "The studio prints ringgit amounts and does not say nett or ++.": "摄影室印出令吉金额，没有写明是净价还是 ++。",
  "The wedding package price quoted is inclusive of 8% service tax. Other new government taxes are borne by the guest.": "所报婚宴配套价格已含 8% 服务税。其他新增的政府税由宾客承担。",
};

export function translateTaxNote(locale: Locale, note: string): string {
  return fromEnglish(locale, note, taxNoteZh[note] ?? note);
}
