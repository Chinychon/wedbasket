import type { SkippedSource } from "../src/lib/types.ts";

/** Sources considered and not ingested. Reasons are factual, not a place to hide a price. */
export const SKIPPED: SkippedSource[] = [
  {
    id: "shangri-la-kuala-lumpur",
    url: "https://www.shangri-la.com/",
    reason: "robots.txt returned HTTP 403 to WedBasketBot. Not fetched. A 2026 brochure is publicly linked elsewhere, but the price was not copied in from search snippets.",
  },
  {
    id: "grand-hyatt-kuala-lumpur",
    url: "https://www.hyatt.com/",
    reason: "robots.txt returned HTTP 403. The Grand Hyatt wedding PDF was not fetched.",
  },
  {
    id: "pavilion-hotel-kuala-lumpur",
    url: "https://www.banyantree.com/",
    reason: "robots.txt returned HTTP 403. The Pavilion Hotel wedding PDF was not fetched.",
  },
  {
    id: "lai-ching-yuen-grand-millennium",
    url: "https://www.millenniumhotels.com/",
    reason: "robots.txt returned HTTP 403. The Lai Ching Yuen 2025 PDF was not fetched.",
  },
  {
    id: "four-seasons-kuala-lumpur",
    url: "https://www.fourseasons.com/kualalumpur/weddings/venues/",
    reason: "robots.txt returned HTTP 403. Not listed, even as price on request.",
  },
  {
    id: "weddings-at-hilton",
    url: "https://weddingsathilton.com/doubletree-by-hilton-kuala-lumpur/",
    reason: "TLS certificate hostname does not match weddingsathilton.com. Verification was not disabled. DoubleTree by Hilton Kuala Lumpur and the Hilton Kuala Lumpur wedding portal were not ingested. A commonly quoted per-table figure was not copied in.",
  },
  {
    id: "hilton-com-hotel-pages",
    url: "https://www.hilton.com/en/hotels/kulhihi-hilton-kuala-lumpur/events/",
    reason: "robots.txt allows the events path, but the origin returned HTTP 403 to WedBasketBot. Not listed.",
  },
  {
    id: "me-studio",
    url: "https://mestudio.me/",
    reason: "DNS lookup failed for mestudio.me. Not ingested.",
  },
  {
    id: "jw-marriott-kuala-lumpur-events",
    url: "https://www.marriott.com/en-us/hotels/kuljw-jw-marriott-hotel-kuala-lumpur/events/",
    reason: "Official events URL returned HTTP 404. Not listed.",
  },
  {
    id: "ickl-guessed-brochure-path",
    url: "https://kualalumpur.intercontinental.com/resources/wedding-assets/ickl-chinese-wedding-brochure-2026.pdf",
    reason: "This guessed path returned HTTP 404. The brochure actually linked from the Chinese wedding page, on the hotel’s asset CDN, was fetched instead.",
  },
  {
    id: "eq-chinese-romance-html",
    url: "https://www.eqkualalumpur.equatorial.com/en/weddings/chinese-romance/",
    reason: "HTML returned HTTP 403. Prices were taken from the hotel’s own PDFs, which returned 200.",
  },
  {
    id: "aggregators",
    reason: "Bridepay, The Wedding Notebook and KL Wedding were not used as price sources. They are not the vendor’s own site.",
  },
  {
    id: "social",
    reason: "Facebook, Instagram and any page behind a login were not fetched.",
  },
  {
    id: "st-regis-meeting-rates",
    url: "https://www.marriott.com/en-us/hotels/kulxr-the-st-regis-kuala-lumpur/events/",
    reason: "The events page was fetched. It prints meeting meal rates (breakfast, lunch, dinner per person). Those are not wedding packages and were not turned into banquet prices.",
  },
  {
    id: "sofitel-gym",
    url: "https://www.sofitel-kualalumpur-damansara.com/weddings/",
    reason: "The wedding page includes RM299+ for a one-month Sofitel Fitness membership. That line was not treated as a wedding price.",
  },
  {
    id: "singapore",
    reason: "No Singapore hotel sheet was fetched in this seed. The Singapore page stays empty rather than repeating a remembered price.",
  },
];
