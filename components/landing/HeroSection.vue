<template>
  <!-- [COMP-HERO] — Haut de l'accueil. 3 mises en page, choisies dans
       Tableau de bord → Personnalisation (useHeroLayout) :
       - editorial : photo pleine page, texte en bas à gauche ;
       - centered  : photo pleine page, texte au milieu ;
       - framed    : photo encadrée de crème, texte en dessous.
       Mêmes textes partout (HeroText.vue). Pas de gros « BOTICIA » : le
       nom est déjà dans le logo de l'en-tête (demande de Laëtitia,
       déc. 2026). Les marges reprennent celles de l'en-tête (Header.vue :
       px-4 md:px-10, puis px-4 md:px-8 + bordure 2 px). -->

  <!-- Photo pleine page : Éditorial et Centré -->
  <section
    v-if="isOverPhoto"
    class="relative bg-dark overflow-hidden min-h-screen max-h-[900px]
      -mt-[92px] md:-mt-32"
  >
    <div class="absolute inset-0">
      <img
        ref="heroImg"
        :src="imageUrl"
        :srcset="imageSrcset(imageUrl)"
        sizes="100vw"
        alt="Boticia"
        fetchpriority="high"
        class="w-full h-full object-cover scale-110 hero-zoom"
        @error="imageFailed = true"
      />
      <!-- Éditorial : voile léger, plus sombre en bas à gauche, là où se
           trouve le texte. Centré : voile égal partout. -->
      <template v-if="layout === 'editorial'">
        <div class="absolute inset-0 bg-dark/35" />
        <div
          class="absolute inset-0 bg-gradient-to-tr from-dark/75
            via-dark/25 to-transparent"
        />
      </template>
      <div v-else class="absolute inset-0 bg-dark/50" />
    </div>

    <!-- Pétales qui tombent -->
    <div class="absolute inset-0 overflow-hidden pointer-events-none">
      <div class="petal petal-1" />
      <div class="petal petal-2" />
      <div class="petal petal-3" />
      <div class="petal petal-4" />
      <div class="petal petal-5" />
    </div>

    <div
      class="relative h-screen max-h-[900px] flex flex-col px-4 md:px-10"
      :class="
        layout === 'editorial'
          ? 'justify-end pb-16 md:pb-24'
          : 'justify-center items-center pt-16'
      "
    >
      <div class="px-4 md:px-8 border-2 border-transparent max-w-4xl">
        <HeroText
          tone="light"
          :align="layout === 'centered' ? 'center' : 'left'"
        />
      </div>
    </div>
  </section>

  <!-- Cadre : photo avec une marge crème autour (mêmes bords que
       l'en-tête), textes à gauche dessous -->
  <section
    v-else
    class="bg-cream-light -mt-[92px] md:-mt-32 pt-[108px] md:pt-[152px]
      px-4 md:px-10"
  >
    <div
      class="relative overflow-hidden h-[60vh] md:h-[calc(100vh-21rem)]
        min-h-[340px] max-h-[720px]"
    >
      <img
        ref="heroImg"
        :src="imageUrl"
        :srcset="imageSrcset(imageUrl)"
        sizes="100vw"
        alt="Boticia"
        fetchpriority="high"
        class="absolute inset-0 w-full h-full object-cover hero-zoom"
        @error="imageFailed = true"
      />
    </div>
    <div class="px-4 md:px-8 border-2 border-transparent py-8 md:py-10">
      <HeroText tone="dark" size="sm" />
    </div>
  </section>
</template>

<script setup>
const heroImage = useHeroImage();
const { layout, isOverPhoto } = useHeroLayout();
// Si la photo choisie est introuvable (fichier supprimé), on retombe sur
// la photo par défaut plutôt que sur un fond vide.
const imageFailed = ref(false);
const heroImg = ref(null);
const imageUrl = computed(() =>
  imageFailed.value ? HERO_DEFAULT_IMAGE : heroImage.value
);
// Rendu serveur : l'image peut avoir échoué avant que Vue n'écoute l'erreur.
onMounted(() => {
  const img = heroImg.value;
  if (img && img.complete && img.naturalWidth === 0) imageFailed.value = true;
});
</script>

<style scoped>
/* Zoom in on load */
.hero-zoom {
  animation: zoomIn 8s ease-out forwards;
}
@keyframes zoomIn {
  from { transform: scale(1.15); }
  to { transform: scale(1.05); }
}

/* Apparition des textes : dans HeroText.vue */

/* Floating petals */
.petal {
  position: absolute;
  width: 8px;
  height: 8px;
  background: rgba(250, 248, 245, 0.1);
  border-radius: 50% 0 50% 0;
  animation: floatPetal linear infinite;
}
.petal-1 { left: 10%; top: -10%; animation-duration: 12s; animation-delay: 0s; width: 6px; height: 6px; }
.petal-2 { left: 30%; top: -10%; animation-duration: 15s; animation-delay: 2s; width: 10px; height: 10px; }
.petal-3 { left: 55%; top: -10%; animation-duration: 11s; animation-delay: 4s; width: 7px; height: 7px; }
.petal-4 { left: 75%; top: -10%; animation-duration: 14s; animation-delay: 1s; width: 9px; height: 9px; }
.petal-5 { left: 90%; top: -10%; animation-duration: 13s; animation-delay: 3s; width: 5px; height: 5px; }

@keyframes floatPetal {
  0% {
    transform: translateY(-10vh) rotate(0deg);
    opacity: 0;
  }
  10% { opacity: 0.6; }
  90% { opacity: 0.3; }
  100% {
    transform: translateY(110vh) rotate(360deg);
    opacity: 0;
  }
}

</style>
