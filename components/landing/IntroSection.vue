<template>
  <!-- [COMP-INTRO] — « Qui sommes-nous ? »
       Même gabarit que l'ouverture de la page Créations (demande de
       Laëtitia, déc. 2026) : texte à gauche sur 5 colonnes, grande photo
       à droite sur 7. Sur téléphone, la photo passe sous le texte, d'un
       bord à l'autre. Sans photo, le texte reste seul, centré. -->
  <section class="py-20 md:py-28 bg-white">
    <div class="px-5 sm:px-10">
      <div
        v-if="photo"
        class="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-10
          md:gap-8 items-center"
      >
        <div class="md:col-span-5">
          <span class="section-tagline">{{ $t("intro.tagline") }}</span>
          <h2 class="section-title-lg text-balance">
            {{ $t("intro.title") }}
          </h2>
          <p class="feature-description mt-6">
            {{ $t("intro.description") }}
          </p>
          <Button variant="link" :to="localePath('creations')" class="mt-8">
            {{ $t("intro.cta") }}
          </Button>
        </div>

        <div class="md:col-span-7 md:col-start-6 -mx-5 sm:mx-0">
          <div class="overflow-hidden aspect-[4/5] md:aspect-[5/6]">
            <img
              :src="photo.public_url"
              :srcset="imageSrcset(photo.public_url)"
              sizes="(min-width: 768px) 58vw, 100vw"
              :alt="photo.alt || $t('intro.title')"
              loading="lazy"
              class="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      <div v-else class="max-w-3xl mx-auto text-center">
        <span class="section-tagline">{{ $t("intro.tagline") }}</span>
        <h2 class="section-title-lg">{{ $t("intro.title") }}</h2>
        <p class="feature-description mt-6 max-w-2xl mx-auto">
          {{ $t("intro.description") }}
        </p>
        <div class="mt-10">
          <Button variant="link" :to="localePath('creations')">
            {{ $t("intro.cta") }}
          </Button>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
const localePath = useLocalePath();
const { locale } = useI18n();

// La photo choisie dans le tableau de bord (Accueil → « Qui sommes-nous ? »).
// Tant qu'elle n'en a pas choisi, on reprend la grande photo d'ouverture de
// la page Créations.
const { data: homePhotos } = await useFetch("/api/photos/home", {
  query: { locale },
});
const chosen = computed(() => homePhotos.value?.data?.intro?.[0] || null);

const { data: creationsPhotos } = chosen.value
  ? { data: ref(null) }
  : await useFetch("/api/photos/creations", { query: { locale } });

const photo = computed(
  () => chosen.value || creationsPhotos.value?.data?.opening?.[0] || null,
);
</script>
