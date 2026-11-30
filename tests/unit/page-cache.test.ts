import { describe, it, expect } from "vitest";
import { isCacheablePage } from "~/server/utils/page-cache";

describe("isCacheablePage", () => {
  it("accepte les pages publiques, dans les 3 langues", () => {
    for (const url of [
      "/fr",
      "/en",
      "/ja",
      "/fr/mariages",
      "/en/mariages",
      "/ja/mariages",
      "/fr/evenements",
      "/en/ateliers",
      "/fr/creations",
      "/fr/about",
      "/ja/faq",
      "/en/legal",
    ]) {
      expect(isCacheablePage("GET", url), url).toBe(true);
    }
  });

  it("refuse tout ce qui dépend d'une personne", () => {
    for (const url of [
      "/",
      "/fr/devis",
      "/fr/login",
      "/fr/confirm",
      "/fr/dashboard",
      "/fr/dashboard/galleries",
      "/fr/mon-projet",
      "/fr/admin/login",
      "/fr/success",
      "/api/photos/home",
      "/api/user/role",
      "/fr/page-inconnue",
    ]) {
      expect(isCacheablePage("GET", url), url).toBe(false);
    }
  });

  it("refuse une adresse avec paramètres ou un envoi de données", () => {
    expect(isCacheablePage("GET", "/fr?token=abc")).toBe(false);
    expect(isCacheablePage("GET", "/fr/mariages?utm_source=x")).toBe(false);
    expect(isCacheablePage("POST", "/fr")).toBe(false);
  });
});
