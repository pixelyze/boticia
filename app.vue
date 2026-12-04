<template>
  <div
    class="min-h-screen bg-white selection:bg-fuchsia-300 selection:text-fuchsia-900"
  >
    <a
      href="#main-content"
      class="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[200] focus:px-4 focus:py-2 focus:bg-dark focus:text-cream focus:rounded-lg focus:text-sm focus:font-semibold"
    >
      {{ $t("nav.skip_to_content") }}
    </a>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <!-- Mode modification des textes : chargé seulement pour l'admin,
         sur les pages publiques -->
    <ClientOnly>
      <LazySiteTextEditor v-if="textEditMode && isPublicPage" />
    </ClientOnly>
  </div>
</template>

<script setup>
// Initialize site theme (loads from CMS config and applies CSS variable)
useSiteTheme();

// SEO: inject lang attr, canonical URLs, and hreflang tags for every page
const i18nHead = useLocaleHead({ addSeoAttributes: true });
useHead({
  htmlAttrs: computed(() => i18nHead.value.htmlAttrs),
  link: computed(() => i18nHead.value.link),
  meta: computed(() => i18nHead.value.meta),
});

// Mode modification des textes (voir composables/useTextEditMode.ts)
const { active: textEditMode, watchActivation } = useTextEditMode();
const route = useRoute();
const isPublicPage = computed(() => route.meta.layout === "homepage");
if (import.meta.client) watchActivation();

// Texte alternatif de l'image de partage (og:image, voir nuxt.config.ts)
const { t } = useI18n();
useSeoMeta({
  ogImageAlt: () => t("seo.og_image_alt"),
  twitterImageAlt: () => t("seo.og_image_alt"),
});
</script>
