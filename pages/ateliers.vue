<template>
  <div>
    <!-- Hero + Workshop types -->
    <section class="py-20 md:py-28 bg-cream-light">
      <div class="container mx-auto px-6">
        <div
          class="max-w-6xl mx-auto grid grid-cols-1 gap-12 items-start
                 md:grid-cols-[2fr_3fr] md:gap-20"
        >
          <!-- Text -->
          <div>
            <span class="section-tagline">
              {{ $t("workshops.tagline") }}
            </span>
            <h1 class="section-title-lg">
              {{ $t("workshops.title") }}
            </h1>
            <p class="para-lead mt-6">
              {{ $t("workshops.intro") }}
            </p>
            <Button
              variant="cta"
              :to="localePath('devis')"
              @click="trackEvent('devis-clic', { source: 'haut-de-page' })"
              class="mt-8"
            >
              {{ $t("workshops.cta") }}
            </Button>
          </div>
          <!-- Types d'ateliers : liste entre filets -->
          <div>
          <ul class="border-t border-dark/20">
            <li
              v-for="workshop in workshopTypes"
              :key="workshop.id"
              class="flex items-start gap-5 py-7 border-b border-dark/20"
            >
              <IconPhosphor :name="workshop.icon" size="md" class="text-dark mt-1" />
              <div>
                <h3 class="item-heading mb-2">
                  {{ workshop.title }}
                </h3>
                <p class="para">
                  {{ workshop.desc }}
                </p>
              </div>
            </li>
          </ul>
          <SiteTextListAdd list-id="workshops.types" />
          </div>
        </div>
      </div>
    </section>

    <!-- Workshop photos — simple grid of 3 (not enough photos for a gallery) -->
    <section
      v-if="workshopPhotos.length"
      class="py-16 md:py-24 bg-white overflow-hidden"
    >
      <div class="px-5 sm:px-10 mb-10">
        <div class="max-w-6xl mx-auto">
          <span class="section-tagline">
            {{ $t("workshops.gallery_tagline") }}
          </span>
          <h2 class="section-title-lg">{{ $t("workshops.gallery_title") }}</h2>
        </div>
      </div>

      <div class="px-5 sm:px-10">
        <div class="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div
            v-for="photo in workshopPhotos"
            :key="photo.id"
            class="relative aspect-[3/4] overflow-hidden"
          >
            <img
              :src="photo.public_url"
              :alt="photo.alt || photo.caption || $t('workshops.gallery_alt')"
              loading="lazy"
              class="absolute inset-0 w-full h-full object-cover"
            />
          </div>
        </div>
      </div>
    </section>

    <!-- For whom (Pour qui) -->
    <section class="py-16 md:py-24 bg-cream-light">
      <div class="container mx-auto px-6">
        <div
          class="max-w-6xl mx-auto grid grid-cols-1 gap-12 items-start
                 md:grid-cols-[2fr_3fr] md:gap-20"
        >
          <!-- Text -->
          <div>
            <span class="section-tagline">
              {{ $t("workshops.audience_tagline") }}
            </span>
            <h2 class="section-title-lg">
              {{ $t("workshops.audience_title") }}
            </h2>
            <p class="para-lead mt-6">
              {{ $t("workshops.audience_desc") }}
            </p>
          </div>
          <!-- Publics : deux colonnes entre filets -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-12">
            <article
              v-for="audience in audiences"
              :key="audience.id"
              class="py-7 border-t border-dark/20"
            >
              <IconPhosphor :name="audience.icon" size="md" class="text-dark mb-4" />
              <h3 class="item-heading mb-2">
                {{ audience.title }}
              </h3>
              <p class="para">
                {{ audience.desc }}
              </p>
            </article>
            <SiteTextListAdd list-id="workshops.audiences" in-grid />
          </div>
        </div>
      </div>
    </section>

    <!-- CTA -->
    <section class="py-16 md:py-24 bg-white">
      <div class="container mx-auto px-6 text-center">
        <h2 class="section-title-lg mb-4">
          {{ $t("workshops.cta_title") }}
        </h2>
        <p class="para-lead mb-8 max-w-xl mx-auto">
          {{ $t("workshops.cta_desc") }}
        </p>
        <Button
          variant="cta"
          :to="localePath('devis')"
          @click="trackEvent('devis-clic', { source: 'bas-de-page' })"
        >
          {{ $t("workshops.cta") }}
        </Button>
      </div>
    </section>
  </div>
</template>

<script setup>
import { useSiteTextList } from "~/composables/useSiteTexts";
import { useI18n } from "vue-i18n";

definePageMeta({
  layout: "homepage",
  pageTransition: false,
});

// Adresses traduites : l'anglais et le japonais ont une adresse en anglais.
// Les anciennes (/en/ateliers…) redirigent en 301, voir server/middleware/redirects.ts
defineI18nRoute({
  paths: {
    fr: "/ateliers",
    en: "/workshops",
    ja: "/workshops",
  },
});


const { t, locale } = useI18n();
const localePath = useLocalePath();
const config = useRuntimeConfig();
const siteUrl = config.public.siteUrl;

// Liste complétable par Laëtitia (utils/site-text-lists.ts)
const workshopTypes = useSiteTextList("workshops.types");

useHead({
  title: t("workshops.title") + " | Boticia Provence",
  meta: [{ name: "description", content: t("workshops.intro") }],
  script: [
    {
      type: "application/ld+json",
      innerHTML: computed(() => JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Service",
        "name": "Ateliers d'art floral",
        "description": t("workshops.intro"),
        "provider": {
          "@type": "Florist",
          "name": "Boticia",
          "url": siteUrl,
        },
        "serviceType": "Floral Design Workshop",
        "areaServed": {
          "@type": "State",
          "name": "Provence-Alpes-Côte d'Azur",
        },
        "hasOfferCatalog": {
          "@type": "OfferCatalog",
          "name": "Ateliers proposés",
          // Suit la liste affichée (ateliers ajoutés ou retirés)
          "itemListElement": workshopTypes.value.map((type) => ({
            "@type": "Offer",
            "itemOffered": { "@type": "Service", "name": type.title },
          })),
        },
      })),
    },
    {
      type: "application/ld+json",
      innerHTML: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
          {
            "@type": "ListItem",
            "position": 1,
            "name": "Boticia",
            "item": `${siteUrl}/${locale.value}`,
          },
          {
            "@type": "ListItem",
            "position": 2,
            "name": t("workshops.title"),
            "item": `${siteUrl}${localePath("ateliers")}`,
          },
        ],
      }),
    },
  ],
});


// Les 3 photos choisies dans le tableau de bord (page « Photos », Atelier
// floral). Une case vide n'est pas affichée.
// La langue choisit la légende (anglaise pour "en" et "ja")
const { data: workshopData } = await useFetch("/api/photos/workshops", {
  query: { locale },
});
const workshopPhotos = computed(() =>
  (workshopData.value?.data?.grid ?? []).filter(Boolean),
);

// Liste complétable par Laëtitia (utils/site-text-lists.ts)
const audiences = useSiteTextList("workshops.audiences");
</script>
