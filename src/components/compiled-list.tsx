import type { Locale, PackagePrice } from "@/lib/types";
import { PriceBlock } from "@/components/site";
import { vendorBySlug } from "@/lib/catalog";
import { lineName } from "@/lib/line-name";

export function CompiledList({ packages, locale }: { packages: PackagePrice[]; locale: Locale }) {
  if (!packages.length) return null;
  return (
    <div>
      {packages.map((pkg) => {
        const vendor = vendorBySlug(pkg.vendorSlug);
        return (
          <section className="package" key={pkg.id}>
            <h2>{vendor?.name}</h2>
            <p className="meta">{lineName(pkg, locale, "always")}</p>
            <PriceBlock pkg={pkg} locale={locale} />
          </section>
        );
      })}
    </div>
  );
}
