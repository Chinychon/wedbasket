import photos from "../../data/photos.json";

export type PhotoCredit = {
  id: string;
  file: string;
  pageUrl: string;
  imageUrl: string;
  author: string;
  licence: string;
  licenceUrl: string;
  caption: string;
};

export function photoCredits(): PhotoCredit[] {
  return photos as PhotoCredit[];
}

export function photoById(id: string): PhotoCredit {
  const photo = photoCredits().find((item) => item.id === id);
  if (!photo) throw new Error(`missing photo ${id}`);
  return photo;
}
