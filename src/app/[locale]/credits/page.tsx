import { notFound } from "next/navigation";
import { photoCredits } from "@/lib/photos";
import { isLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import type { Locale } from "@/lib/types";

export async function generateMetadata({ params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  return pageMeta({
    locale: locale === "zh" ? "zh" : "en",
    path: "/credits/",
    title: locale === "zh" ? "照片致谢" : "Photo credits",
    description: locale === "zh" ? "本站气氛照片的作者、来源与许可证。" : "Authors, sources and licences for the atmosphere photographs on this site.",
  });
}

export default async function CreditsPage({ params }: LayoutProps<"/[locale]">) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  return (
    <div className="wrap ruled page-hero">
      <h1>{locale === "zh" ? "照片致谢" : "Photo credits"}</h1>
      <p>
        {locale === "zh"
          ? "下列照片只作气氛用途，不是任何入场场地的实拍。每张都记录了页面网址、作者和许可证。"
          : "These photographs are atmosphere only. None of them is a picture of a listed venue. Each row records the page URL, the author and the licence."}
      </p>
      <p>
        {locale === "zh"
          ? "选用这些照片，是因为许可证允许公开使用，并且作者、页面和许可证都能核对。Pexels 许可证允许使用和修改，但不允许把未修改的照片当作独立商品出售。Unsplash 许可证同样允许免费使用。Wikimedia 上的茶壶照片以 CC BY-SA 2.0 使用，本站将其缩小，并保留相同的署名与相同方式分享要求。照片里的场地、礼服和人物都不是婚篮入档的商家。"
          : "These pictures were chosen because the licence allows public use and the author, page and licence can be checked. The Pexels License allows use and modification, and it does not allow selling an unaltered photo as a standalone product. The Unsplash License likewise allows free use. The teapot photograph on Wikimedia Commons is used under CC BY-SA 2.0; the site resized it and keeps the attribution and share-alike terms. The rooms, dresses and people in these pictures are not the vendors filed on WedBasket."}
      </p>
      <ul className="inclusions">
        {photoCredits().map((photo) => (
          <li key={photo.id}>
            {photo.caption} {photo.author}.{" "}
            <a href={photo.pageUrl} rel="noreferrer">
              {photo.pageUrl}
            </a>
            .{" "}
            <a href={photo.licenceUrl} rel="noreferrer">
              {photo.licence}
            </a>
            .
          </li>
        ))}
      </ul>
      <p>
        {locale === "zh"
          ? "若日后把图片放到 R2，对象键与这里的文件名对应。致谢页仍是读者核对作者和许可证的地方。更换照片时，必须同时更换这一页的记录，不能只换图片文件。"
          : "If the images are later stored in R2, the object key follows the file name on this page. The credits page remains the place a reader checks the author and the licence. Replacing a photograph means replacing the row here as well, not only the image file."}
      </p>
    </div>
  );
}
