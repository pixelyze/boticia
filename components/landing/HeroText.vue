<template>
  <!-- [COMP-HERO-TEXT] — Textes du haut de l'accueil, les mêmes dans les
       3 mises en page (HeroSection.vue) :
       - H1 (SEO) : métier en grand, puis lieux sur une 2e ligne. Le « · »
         reste dans le texte (lu par Google et les lecteurs d'écran) ;
       - puis « Événements & corporate », séparé par un espace (sans
         filet, demande de déc. 2026).
       Pas de bouton (demande de Laëtitia) : le devis est dans l'en-tête
       et le menu, les créations plus bas.
       tone : light = texte clair sur la photo ; dark = texte foncé sur
       fond crème. row : H1 à gauche, ligne 1 à droite (mise en page
       « Cadre »). -->
  <div
    :class="[
      tone === 'light'
        ? 'text-cream [text-shadow:0_1px_16px_rgb(0_0_0/0.35)]'
        : 'text-dark',
      align === 'center' ? 'flex flex-col items-center text-center' : '',
      row
        ? 'flex flex-col md:flex-row md:items-end md:justify-between md:gap-10'
        : '',
    ]"
  >
    <h1 :class="row ? 'md:flex-1' : ''">
      <span
        class="block font-heading font-normal leading-[1.05] tracking-tight
          [line-break:strict] [word-break:auto-phrase] hero-slide hero-slide-1"
        :class="TITLE_SIZES[size]"
        >{{ $t("hero.heading_trade") }}</span
      ><span class="sr-only"> · </span>
      <span
        class="block hero-fade hero-fade-1"
        :class="[
          SMALL_CAPS,
          size === 'sm'
            ? 'mt-3 text-sm md:text-base'
            : 'mt-4 md:mt-6 text-base md:text-lg',
        ]"
        >{{ $t("hero.heading_places") }}</span
      >
    </h1>

    <p
      class="hero-fade hero-fade-2"
      :class="[
        SMALL_CAPS,
        size === 'sm' ? 'text-xs md:text-sm' : 'text-sm md:text-base',
        row
          ? 'mt-5 md:mt-0 md:pb-1 md:flex-1 md:text-right'
          : 'mt-8 md:mt-10',
      ]"
    >
      {{ $t("hero.line_1") }}
    </p>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    tone?: "light" | "dark";
    align?: "left" | "center";
    size?: "lg" | "md" | "sm";
    row?: boolean;
  }>(),
  { tone: "light", align: "left", size: "lg", row: false },
);

// Les 2 lignes en capitales (lieux, ligne 1) : même police, même couleur ;
// les lieux un cran plus gros. Police des textes (font-body) : sans elle,
// les lieux, placés dans le H1, prenaient la police des titres.
const SMALL_CAPS = computed(() => [
  "font-body font-normal uppercase tracking-[0.35em]",
  props.tone === "light" ? "text-cream/90" : "text-dark/70",
]);

// Taille du métier selon la place disponible
const TITLE_SIZES = {
  lg: "text-4xl md:text-6xl lg:text-7xl",
  md: "text-4xl md:text-5xl lg:text-6xl",
  sm: "text-3xl md:text-4xl lg:text-5xl",
} as const;
</script>

<style scoped>
/* Apparition douce */
.hero-fade {
  opacity: 0;
  transform: translateY(15px);
  animation: fadeUp 0.8s ease-out forwards;
}
.hero-fade-1 { animation-delay: 0.3s; }
.hero-fade-2 { animation-delay: 0.5s; }

@keyframes fadeUp {
  to { opacity: 1; transform: translateY(0); }
}

/* Le métier monte */
.hero-slide {
  opacity: 0;
  transform: translateY(100%);
  animation: slideUp 1s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
.hero-slide-1 { animation-delay: 0.2s; }

@keyframes slideUp {
  to { opacity: 1; transform: translateY(0); }
}

@media (prefers-reduced-motion: reduce) {
  .hero-fade,
  .hero-slide {
    animation: none;
    opacity: 1;
    transform: none;
  }
}
</style>
