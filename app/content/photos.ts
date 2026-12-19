/**
 * Photos. Only freely licensed pictures go here (Wikimedia Commons or the
 * site's own), each with its author, license and source page, because the
 * credit line on the page is part of the license.
 *
 * Keys are the page path without the leading slash: `do/<slug>`,
 * `neighborhoods/<slug>` or `guides/<slug>`. A page with no entry shows no photo.
 */

export interface Photo {
  /** Full image URL. */
  src: string;
  /** What the picture shows, for screen readers. */
  alt: string;
  width: number;
  height: number;
  /** The author as the source credits them. */
  author: string;
  /** License name as the source gives it, like "CC BY-SA 4.0" or "Public domain". */
  license: string;
  licenseUrl?: string;
  /** The file's own page, like its Wikimedia Commons file page. */
  sourceUrl: string;
}

export const PHOTOS: Record<string, Photo> = {};

export function getPhoto(key: string): Photo | undefined {
  return PHOTOS[key];
}
