# WedBasket source data (Klang Valley wedding prices)

Compiled 22 Dec 2026 (MYT). All rows carry `source_url` and `retrieved_date`: 2026-12-22, except five Mon Chéri rows in file 04 added on 2027-01-01.
Prices are copied as published. Nothing is estimated. Blank means the source did not state it.
No photos were collected.

## Files and row counts

| File | Rows | Contents |
|---|---|---|
| 01_hotel_ballroom_wedding_packages.csv | 52 | Hotel wedding packages: Chinese, Western and intimate |
| 02_chinese_restaurant_banquet_packages.csv | 79 | Chinese restaurant banquet packages (28 from venues' own brochures, 51 range rows from a secondary guide) |
| 03_church_wedding_fees.csv | 7 | JPN civil registration and licence fees that apply to church weddings. No Klang Valley church publishes its own fees (see gaps) |
| 04_bridal_studio_photographer_packages.csv | 40 | Bridal studio, photography, video, gown and bridal makeup packages |
| 05_wedding_car_rental.csv | 18 | Wedding and family car rental prices (Grandpride) |
| 06_tea_ceremony_guo_da_li.csv | 18 | Guo da li and hui li gift sets, tea ceremony set and tea ceremony refreshment packages |
| 07_venue_capacities.csv | 47 | Venue capacities in tables, pax or rooms |

Raw source copies (HTML, PDF, extracted text and rendered brochure pages) are in `raw/`. The build scripts are `build_hotel.py`, `build_234.py`, `build_45.py` and `build_67.py`.

## Sources

**Hotels (01)**
- InterContinental Kuala Lumpur: Chinese, Western, Tao and Tatsu intimate package pages, plus the 2026 Chinese brochure PDF.
- Shangri-La Kuala Lumpur: 2026 wedding brochure PDF.
- Pavilion Hotel Kuala Lumpur (managed by Banyan Tree): 2026 wedding PDF.
- Four Seasons Hotel Kuala Lumpur: Chinese Opulence, Chinese Grandeur and Royale package pages.
- Renaissance Kuala Lumpur: wedding e-brochure PDF (Timeless Love packages, valid to 31 Dec 2026).
- Pullman Kuala Lumpur City Centre: Eternity Chinese and Western 2026 PDFs.
- Hotel Maya Kuala Lumpur: weddings page (2026 packages).
- The RuMa Hotel and Residences: 2026 intimate weddings PDF.
- Concorde Hotel Kuala Lumpur: 2026 and 2027 Chinese offer pages and PDFs, the 2027 Xin Cuisine PDF, and the 2026 and 2027 Western offer pages.
- One World Hotel: 2025 wedding package PDF.
- Hotel Royal Signature: Chinese wedding packages page.

**Chinese restaurants (02)**
- Lai Ching Yuen: 2026 wedding package PDF on millenniumhotels.com (valid 1 Sep 2026 to 31 Dec 2027).
- Grand Harbour: 2025 wedding brochures for Pavilion Bukit Jalil, Fahrenheit 88 and Da Men. These are image PDFs, so the prices were read from rendered pages.
- Oriental Group: group, Oriental Star and Ruyi wedding package PDFs.
- The Wedding Notebook, "Chinese Restaurants Wedding Package Pricing 2024" (updated 14 Nov 2026). This is a secondary guide that gives a price range per venue. Its rows are marked `source_type = secondary guide`.

**Church and civil fees (03)**
- JPN (National Registration Department) pages: marriage registration for non-Muslims, licence applications, and the marriage FAQ.

**Bridal (04)**
- ME Studio (Wangsa Maju, KL).
- Stories (TTDI, KL).
- Mon Chéri Signature Bridal (Puchong).
- Zest Studio (location not stated).
- Amlicia Makeup Hair (KL and PJ).

**Cars (05)**
- Grandpride (Petaling Jaya): wedding car guide and rates page.

**Tea ceremony and guo da li (06)**
- Patisserie Rui (Mont Kiara).
- TinyPockets: guo da li boxes and tea ceremony refreshment package.
- Flavour Premium Deals Shop: online store, location not stated.

**Capacities (07)**
- InterContinental KL pages, Lai Ching Yuen PDF, Four Seasons page, RuMa PDF.
- Grand Harbour brochures and Oriental Group banqueting layout PDF.
- Concorde capacity chart, One World Hotel weddings page, Grand Hyatt capacity chart PDF.

## Previously blocked sources: retried

| Source | Result |
|---|---|
| Shangri-La KL | Direct download from the box got HTTP 403 (Cloudflare challenge). The 2026 brochure was read through the web fetch tool. Included. |
| Four Seasons KL | Direct download got HTTP 403. The package pages were read through the web fetch tool. Included. |
| Pavilion Hotel KL (Banyan Tree) | Direct download got HTTP 403. The 2026 wedding PDF was read through the web fetch tool. Included. The package names did not survive text extraction, so the two tiers are labelled by price. |
| Lai Ching Yuen | The 2026 wedding PDF on millenniumhotels.com downloaded normally. Included. |
| Grand Hyatt KL | hyatt.com wedding page and package PDF timed out on both direct download and web fetch. The capacity chart PDF on assets.hyatt.com was readable, and that host's robots.txt allows PDFs. Only the Grand Ballroom banquet capacity (700) is recorded. No Grand Hyatt package price was collected. |
| DoubleTree by Hilton KL | The 2026 Chinese wedding PDF is hosted on eatdrinkhilton.com, whose robots.txt disallows `/*.pdf$`. Skipped to respect robots.txt. The site's HTML pages returned 403. No row. |
| Hilton KL | hilton.com returned HTTP 403 and web fetch timed out. eatdrinkhilton.com PDFs are disallowed by robots.txt. No row. |

## Skipped

- Church of Divine Mercy wedding guidelines PDF: the church is in Penang, outside the Klang Valley.
- Snap By Three pricing: Penang photographer.
- Pan Pacific KL Chinese wedding PDF: the URL now returns 404.
- Sunway Resort Chinese fusion wedding PDF: dated 2021 and shows no prices.
- Grandpride guide "Wedding Car Rental Price in Malaysia": marked "Draft, not public", so not used. The published KL wedding guide and rates page were used instead.
- Hantaran and guo da li bakers article (The Wedding Notebook): lists bakers but no prices.
- Photos: none collected, so no licensing to record.

## Gaps

- **Church fees:** no Klang Valley church was found publishing its wedding, solemnisation or hall fees. St Ignatius PJ's wedding pages and checklist give procedures but no fees. Only the JPN civil fees are recorded. Calculator sites give typical ranges, but those are estimates, so they were left out.
- **Grand Hyatt, DoubleTree KL, Hilton KL:** no package prices (see table above).
- **Shangri-La capacity:** the brochure's capacity table is scrambled in text extraction, so no figures were recorded.
- **Tax status:** many sources say only "+" or "++", or say nothing. The `tax_service_charge_note` column records exactly what each source says, or "not stated".
- **Per-person pricing:** some hotel packages (Western packages, Hotel Maya, Four Seasons, RuMa, Tatsu) are priced per person, not per table. The `price_unit` column records this.
- **Wedding cars:** only one provider (Grandpride) publishes prices. Other KL wedding car firms appear to be quote-only.
- **Tea ceremony services:** no published prices were found for tea ceremony hosts or dai kam jie services in the Klang Valley.
- **Secondary ranges:** the Wedding Notebook restaurant rows are ranges across each venue's menus, not single package prices. Two of them (Hao Xiang Chi Sekinchan and Triang) look to be outside the Klang Valley but are listed under Selangor in the guide.
- **Older brochures:** the One World Hotel brochure is for 2025 and may have been superseded.
- **Currency not printed:** Amlicia's prices have no currency symbol on the page.
