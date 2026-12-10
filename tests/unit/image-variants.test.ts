import { describe, expect, it } from "vitest";
import {
  imageSrcset,
  isVariantPath,
  originalPathOf,
  variantPath,
  variantPathsOf,
} from "~/utils/image-variants";

const GALLERY = "/api/storage/object/public/galleries/portfolio/1791480621862.webp";
const HERO = "/api/storage/object/public/logos/photos/photo-1791830687927.webp";

describe("image-variants", () => {
  it("nomme les copies à côté de la photo", () => {
    expect(variantPath("portfolio/1.webp", 640)).toBe("portfolio/1-w640.webp");
    expect(variantPathsOf("portfolio/1.webp")).toEqual([
      "portfolio/1-w640.webp",
      "portfolio/1-w1280.webp",
    ]);
  });

  it("retrouve la photo d'origine d'une copie", () => {
    expect(isVariantPath("object/public/galleries/a/1-w640.webp")).toBe(true);
    expect(isVariantPath("object/public/galleries/a/1.webp")).toBe(false);
    expect(originalPathOf("object/public/galleries/a/1-w1280.webp")).toBe(
      "object/public/galleries/a/1.webp"
    );
  });

  it("propose les copies des galeries et des photos du site", () => {
    expect(imageSrcset(GALLERY)).toBe(
      `${GALLERY.replace(".webp", "-w640.webp")} 640w, ` +
        `${GALLERY.replace(".webp", "-w1280.webp")} 1280w, ` +
        `${GALLERY} 1920w`
    );
    expect(imageSrcset(HERO)).toContain("-w640.webp 640w");
  });

  it("ne propose rien pour les images sans copies", () => {
    expect(imageSrcset("/bouquet_mariee_boticia._1.webp")).toBeUndefined();
    expect(imageSrcset("/api/storage/object/public/logos/logo-1.png")).toBeUndefined();
    expect(imageSrcset("/api/storage/object/public/logos/photo-1.webp")).toBeUndefined();
    expect(imageSrcset(undefined)).toBeUndefined();
    expect(variantPathsOf("logo-1.png")).toEqual([]);
  });
});
