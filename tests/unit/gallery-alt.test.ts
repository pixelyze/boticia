import { describe, it, expect, afterEach } from "vitest";
import { flushPromises } from "@vue/test-utils";
import { mountSuspended, registerEndpoint } from "@nuxt/test-utils/runtime";
import { createI18n } from "vue-i18n";
import fr from "~/i18n/locales/fr.json?raw";
import BentoGallery from "~/components/landing/BentoGallery.vue";
import GalleryLightbox from "~/components/modals/GalleryLightbox.vue";

// Les vrais textes français : les noms des boutons sont testés tels quels
const i18n = () =>
  createI18n({
    legacy: false,
    locale: "fr",
    messages: { fr: JSON.parse(fr) },
  });

// 9 photos dans la grille, 2 en plus. La 2e n'a pas d'alternative.
const photo = (n: number) => ({
  id: `p${n}`,
  public_url: `/p${n}.webp`,
  caption: n === 2 ? "Légende 2" : null,
  alt: n === 2 ? null : `L'alternative ${n}`,
});
const grid = Array.from({ length: 9 }, (_, i) => photo(i + 1));
const viewer = [photo(10), photo(11)];

registerEndpoint("/api/photos/home", () => ({
  success: true,
  data: { grid, viewer },
}));
registerEndpoint("/api/photos/wedding", () => ({
  success: true,
  data: { grid, viewer },
}));

const mountGrid = (props = {}) =>
  mountSuspended(BentoGallery, {
    props: { page: "home", tagline: "T", title: "T", lightboxTitle: "T", ...props },
    global: { plugins: [i18n()] },
  });

describe("grille", () => {
  it("donne à chaque photo sa propre alternative", async () => {
    const wrapper = await mountGrid();
    const alts = wrapper.findAll("section img").map((i) => i.attributes("alt"));
    expect(alts).toHaveLength(9);
    expect(alts[0]).toBe("L'alternative 1");
    expect(alts[8]).toBe("L'alternative 9");
  });

  it("sans alternative : alt vide, bouton nommé par son action", async () => {
    const wrapper = await mountGrid();
    expect(wrapper.findAll("section img")[1].attributes("alt")).toBe("");
    const label = wrapper.findAll("section button")[1].attributes("aria-label");
    expect(label).toContain("2");
    expect(label).toContain("11");
    expect(label).not.toContain("Légende");
  });

  it("dernière case : alternative, texte visible et action", async () => {
    const wrapper = await mountGrid();
    const last = wrapper.findAll("section button")[8];
    const label = last.attributes("aria-label");
    expect(label).toContain("L'alternative 9");
    expect(label).toContain(last.text());
    expect(last.text()).toBe("+2");
  });

  it("texte de secours gardé sur les pages qui en donnent un", async () => {
    const wrapper = await mountGrid({ page: "wedding", altText: "Secours" });
    const alts = wrapper.findAll("section img").map((i) => i.attributes("alt"));
    expect(alts[0]).toBe("L'alternative 1");
    expect(alts[1]).toBe("Légende 2");
  });
});

describe("visionneuse", () => {
  let wrapper: any;
  afterEach(() => wrapper?.unmount());

  const items = [...grid, ...viewer].map((p) => ({ ...p, alt: p.alt || "" }));
  const thumbs = () =>
    [...document.querySelectorAll("button")].filter((b) =>
      b.querySelector("img"),
    );

  it("nomme chaque vignette, une seule est active", async () => {
    wrapper = await mountSuspended(GalleryLightbox, {
      props: { isOpen: true, items, title: "T", startIndex: 2 },
      global: { plugins: [i18n()] },
    });
    await flushPromises();
    const labels = thumbs().map((b) => b.getAttribute("aria-label"));
    expect(labels).toHaveLength(11);
    expect(new Set(labels).size).toBe(11);
    expect(labels[2]).toContain("L'alternative 3");
    expect(labels[1]).toBeTruthy();
    const active = thumbs().filter((b) => b.hasAttribute("aria-current"));
    expect(active).toHaveLength(1);
    expect(active[0]).toBe(thumbs()[2]);
    expect(active[0].getAttribute("aria-current")).toBe("true");
  });

  it("aucune image sans alt, la grande photo suit la photo affichée", async () => {
    wrapper = await mountSuspended(GalleryLightbox, {
      props: { isOpen: true, items, title: "T", startIndex: 2 },
      global: { plugins: [i18n()] },
    });
    await flushPromises();
    const imgs = () => [...document.querySelectorAll("img")];
    const big = () =>
      imgs().filter((i) => i.getAttribute("alt")).map((i) => i.alt);
    expect(imgs().every((i) => i.hasAttribute("alt"))).toBe(true);
    expect(new Set(big())).toEqual(new Set(["L'alternative 3"]));
    thumbs()[4].click();
    await flushPromises();
    expect(big()).toContain("L'alternative 5");
  });
});
