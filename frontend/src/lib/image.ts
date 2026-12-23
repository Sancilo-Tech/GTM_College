/**
 * Photos uploaded in the admin panel are kept on Cloudinary at the size they
 * were uploaded — often several megabytes straight from a phone or camera.
 * Cloudinary can hand out a smaller copy on request, so the site asks for one
 * no wider than the place the photo is shown, in the lightest format the
 * visitor's browser accepts. The stored original is never changed.
 *
 * Any other address (photos bundled with the site, other hosts, an address that
 * already carries its own size options) is returned exactly as given.
 *
 * Only these widths are requested, so each photo has at most three sized copies.
 */
export type ImageWidth = 160 | 800 | 1600;

const UPLOAD = /^(https?:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)([^/]+)(\/.+)?$/;
const HAS_OPTIONS = /^[a-z]{1,3}_[^/]+$/; // e.g. "w_400,c_fill" — but not a version such as "v1712345678"
const PHOTO = /\.(jpe?g|png|webp|avif|heic|tiff?|bmp)$/i;

export function sized(url: string | null | undefined, width: ImageWidth): string | undefined {
  // No address at all: leave the attribute off (an empty one makes browsers re-request the page).
  if (!url) return undefined;
  const match = UPLOAD.exec(url);
  if (!match) return url;
  const [, prefix, first, rest = ""] = match;
  const path = first + rest;
  const alreadySized = HAS_OPTIONS.test(first) && !/^v\d+$/.test(first);
  if (alreadySized || !PHOTO.test(path.split("?")[0])) return url;
  return `${prefix}f_auto,q_auto,c_limit,w_${width}/${path}`;
}

/** For a photo that spans the screen: a phone-sized and a desktop-sized copy for the browser to choose from. */
export function sizedSet(url: string | null | undefined): string | undefined {
  if (!url || sized(url, 800) === url) return undefined;
  return `${sized(url, 800)} 800w, ${sized(url, 1600)} 1600w`;
}
