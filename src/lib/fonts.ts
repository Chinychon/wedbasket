import { Fraunces, Outfit } from "next/font/google";

export const serif = Fraunces({
  subsets: ["latin"],
  variable: "--font-serif",
  axes: ["SOFT", "WONK", "opsz"],
  display: "swap",
});

export const sans = Outfit({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});
