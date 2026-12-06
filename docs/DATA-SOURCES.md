# Data sources

Fetched 6 December 2026 with `WedBasketBot/1.0`, after reading `robots.txt`, with a pause between requests. Prices in the site are extracted from these saved files. A number that is not in the file is not on the site.

## Used

| Source | What was taken |
| --- | --- |
| [InterContinental Kuala Lumpur Chinese wedding page](https://kualalumpur.intercontinental.com/packages/chinese-wedding-package) | Page saved. Prices taken from the brochure it links. |
| [ICKL Chinese wedding brochure 2026 (PDF)](https://ejmse4m6ybw.exactdn.com/assets/packages/chinese-wedding-package/ickl-chinese-wedding-brochure-2026.pdf) | Opulent Occasion RM3,888 nett, Auspicious Affair RM4,088 nett, Bountiful Blessings RM4,588 nett, each “starting at”, per table of 10. Junior ballroom min 15 tables, Grand min 30. |
| [Tao intimate weddings 2026 (PDF)](https://ejmse4m6ybw.exactdn.com/assets/packages/intimate-wedding-package-tao/tao-wedding-package-2026.pdf) | Same hotel CDN. RM3,688 / 3,788 / 4,188 / 4,588 nett per table. 80–100 persons. |
| [Crowne Plaza KLCC 2026 factsheet (PDF)](https://digital.ihg.com/is/content/ihg/crowne-plaza-kuala-lumpur-11203370558-original?fmt=pdf) | Elegant Bliss RM2,888+, Radiant Celebration RM3,288+, Ultimate Dream RM3,688+. Min 20 tables at Merbau. Valid through 31 Dec 2026. robots.txt was 404, treated as allow. |
| [PARKROYAL COLLECTION Kuala Lumpur Chinese wedding 2027 (PDF)](https://www.panpacific.com/content/dam/pphg-revamp/en/prckul/prc2-0/celebration/wedding-packages/Chinese%20Wedding%20Package%202027.pdf) | Auspicious RM3,088+, Blissful RM3,388+, Harmonious RM3,988+ per table of 10. Exclusive of 8% SST. Through 31 Dec 2027. Path is not the disallowed `/content/pphg-revamp/` prefix. |
| [Pullman KLCC lunch PDF](https://www.pullmanklcc.com.my/wp-content/uploads/2026/03/08.-2026-Chinese-Set-Wedding-Lunch.pdf) | RM2,788 nett, weekend lunch, through 31 Dec 2026. Min 15 / 25 tables. |
| [Pullman KLCC Eternity dinner PDF](https://www.pullmanklcc.com.my/wp-content/uploads/2026/03/02.-2026-Eternity_Chinese-Set-Wedding-Dinner.pdf) | RM2,988 per table, plus 8% service tax. |
| [Pullman KLCC EverAfter dinner PDF](https://www.pullmanklcc.com.my/wp-content/uploads/2026/03/07.-2026-EverAfter_Chinese-Set-Wedding-Dinner.pdf) | RM3,388 per table, plus 8% service tax. |
| [Hao Xiang Chi ICC Pudu 2026 PDF](https://haoxiangchi.com.my/wp-content/uploads/2026/01/HXC_ICC-Pudu-Sky-Ballroom_Wedding-Package-2026-FOR-PREVIEW_compressed.pdf) | 天生一对 RM1,988, 天作之合 RM2,488, 天长地久 RM2,788, 佳偶天成 RM3,688, all nett per table of 10. SST included. Up to 40 tables. |
| [EQ Conservatory Chinese PDF](https://www.eqkualalumpur.equatorial.com/wp-content/uploads/sites/2/2026/08/EQ-Wedding-Conservatory-Package-Chinese.pdf) | Emerald RM488+ and Diamond RM538+ per person. Min 100 persons. Weddings in 2026–2027. |
| [EQ Diamond Ballroom Chinese PDF](https://www.eqkualalumpur.equatorial.com/wp-content/uploads/sites/2/2026/08/EQ-Wedding-Diamond-Package-Chinese.pdf) | Emerald RM4,688+ and Diamond RM5,388+ per table of 10. Min 28 tables. |
| [Marriott Bonvoy Weddings Malaysia showcase](https://www.marriott.com/marriott-brands/portfolio/my-marriott-bonvoy-weddings) | AC Hotel KL and AC Hotel Puchong from RM1,388++. Courtyard KL South from RM2,888+. Ritz-Carlton Li Yen from RM2,688++. The Majestic from RM2,788++ (min 70 tables or RM180,000++). Le Méridien ROM RM290+ per person through 31 Dec 2027. Showcase date 25–26 April 2026 is past, so those from-prices are marked stale. Several other hotels on the page have no printed package price and are listed as price on request. |
| [Sofitel KL Damansara weddings](https://www.sofitel-kualalumpur-damansara.com/weddings/) | Wau Bulan Ballroom named. No package price. RM299+ on the page is a gym membership and was ignored. |
| [One World Hotel weddings](https://www.oneworldhotel.com.my/weddings) | 2025/2026 packages described. No per-table price. A fair discount was not turned into a price. |
| [Sunway Resort weddings](https://www.sunwayhotels.com/sunway-resort/MeetingAndEvents/weddings) | No price printed. |
| [Mandarin Oriental Kuala Lumpur celebrate](https://www.mandarinoriental.com/en/kuala-lumpur/petronas-towers/celebrate) | Banquets up to 1,100 guests. No price. |
| [Sorot Studio pre-wedding](https://sorot.studio/services/engagement-pre-wedding-photography-kuala-lumpur/) | From RM1,500 single location, from RM2,500 dual. Destinations quoted separately. |
| [Ketvondee Studio packages](https://www.ketvondeestudio.com/packages) | Indoor from RM1,988, outdoor from RM2,588. |
| [Unplanned Moments pre-wedding 2026](https://www.unplannedproduction.com/pre-wedding-2026) | RM2,400, RM3,500, RM4,200. Outstation within Malaysia RM500 (day, 100km) and RM1,000 plus accommodation (3D2N). |
| [The St. Regis Kuala Lumpur events](https://www.marriott.com/en-us/hotels/kulxr-the-st-regis-kuala-lumpur/events/) | Fetched only to confirm the hotel. Meeting meal rates were not used as wedding prices. |

## Skipped

| Source | Why |
| --- | --- |
| Shangri-La Kuala Lumpur, Grand Hyatt Kuala Lumpur, Pavilion Hotel Kuala Lumpur (Banyan Tree), Lai Ching Yuen at Grand Millennium, Four Seasons Kuala Lumpur | `robots.txt` returned HTTP 403 to this bot. Not fetched, and prices were not copied from search snippets. |
| weddingsathilton.com (DoubleTree by Hilton Kuala Lumpur, Hilton Kuala Lumpur packages) | The TLS certificate hostname does not match the site. Certificate checks were not disabled. The often-quoted per-table figure was not copied in. |
| hilton.com hotel pages | robots.txt allows the path, but the origin returned HTTP 403. |
| JW Marriott Kuala Lumpur events URL tried | HTTP 404. |
| A guessed InterContinental brochure path under `/resources/wedding-assets/` | HTTP 404. The brochure linked from the wedding page was used instead. |
| EQ Chinese Romance HTML | HTTP 403. The hotel’s PDFs were used. |
| mestudio.me | DNS failure. |
| Bridepay, The Wedding Notebook, KL Wedding | Aggregators, not the vendor’s own site. |
| Facebook, Instagram, anything behind a login | Out of scope. |
| Singapore | No official sheet was fetched in this seed. The Singapore area page is empty on purpose. |

Raw files, extracted text and fetch metadata live in `data/snapshots/<id>/`.
