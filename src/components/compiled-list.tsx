import type { Locale, PackagePrice } from "@/lib/types";
import { PriceBlock } from "@/components/site";
import { vendorBySlug } from "@/lib/catalog";

export function CompiledList({ packages, locale }: { packages: PackagePrice[]; locale: Locale }) {
  if (!packages.length) return null;
  return (
    <div>
      {packages.map((pkg) => {
        const vendor = vendorBySlug(pkg.vendorSlug);
        return (
          <section className="package" key={pkg.id}>
            <h2>{vendor?.name}</h2>
            <p className="meta">{locale === "zh" && pkg.nameZh ? pkg.nameZh : pkg.name}</p>
            <PriceBlock pkg={pkg} locale={locale} />
          </section>
        );
      })}
    </div>
  );
}
