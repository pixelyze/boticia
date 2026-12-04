<template>
  <!-- [COMP-FAQ-V2] — FAQ de l'accueil, version 2
       Même contenu que FAQSection (v1, gardée de côté). Mise en page des
       autres blocs v2 : titre et lien « Voir toutes les questions » à
       gauche, questions à droite. Sur téléphone : titre, lien, questions.
       Padding : py-20 md:py-28 | Background : bg-white (alterne avec les avis, crème clair) -->
  <section class="py-20 md:py-28 bg-white">
    <div class="container mx-auto px-6">
      <div
        class="max-w-6xl mx-auto grid grid-cols-1 gap-12 items-start
               md:grid-cols-[2fr_3fr] md:gap-20"
      >
        <!-- [EL-FAQ-HEADER] -->
        <div>
          <span class="section-tagline">{{ $t("faq.tagline") }}</span>
          <h2 class="section-title-lg">{{ $t("faq.title") }}</h2>
          <Button
            variant="link"
            :to="localePath('/faq')"
            class="mt-8"
          >
            {{ $t("faq.cta_button_all") }}
          </Button>
        </div>

        <!-- [EL-FAQ-LIST] -->
        <div>
          <FAQ :items="faqItems" />
          <SiteTextListAdd list-id="faq.home" />
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { useSiteTextList } from "~/composables/useSiteTexts";

const localePath = useLocalePath();

// Liste complétable par Laëtitia (utils/site-text-lists.ts)
const faqList = useSiteTextList("faq.home");
const faqItems = computed(() =>
  faqList.value.map(({ question, answer }) => ({ question, answer })),
);
</script>
