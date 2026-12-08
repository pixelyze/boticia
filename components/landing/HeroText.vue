<template>
  <!-- [COMP-HERO-TEXT] — Textes du haut de l'accueil, les mêmes dans les
       3 mises en page (HeroSection.vue) :
       - H1 (SEO) : métier en grand, puis lieux sur une 2e ligne. Le « · »
         reste dans le texte (lu par Google et les lecteurs d'écran) ;
       - « Événements & corporate » collé juste dessous, en italique
         (sans filet, demande de déc. 2026).
       Pas de bouton (demande de Laëtitia) : le devis est dans l'en-tête
       et le menu, les créations plus bas.
       tone : light = texte clair sur la photo ; dark = texte foncé sur
       fond crème. -->
  <div
    :class="[
      tone === 'light'
        ? 'text-cream [text-shadow:0_1px_16px_rgb(0_0_0/0.35)]'
        : 'text-dark',
      align === 'center' ? 'flex flex-col items-center text-center' : '',
    ]"
  >
    <h1>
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
            ? 'mt-3 text-base md:text-lg'
            : 'mt-4 md:mt-6 text-lg md:text-xl',
        ]"
        >{{ $t("hero.heading_places") }}</span
      >
    </h1>

    <!-- Ligne 1 : italique en minuscules, pour la distinguer des lieux en
         capitales (pas d'italique en japonais : il serait penché de force) -->
    <p
      class="font-body font-normal hero-fade hero-fade-2"
      :class="[
        COLOR,
        locale === 'ja' ? '' : 'italic',
        size === 'sm'
          ? 'mt-1.5 text-sm md:text-base'
          : 'mt-2 text-base md:text-lg',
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
  }>(),
  { tone: "light", align: "left", size: "lg" },
);

const { locale } = useI18n();

// Lieux et ligne 1 : même police (font-body) et même couleur. Sans
// font-body, les lieux, placés dans le H1, prenaient la police des titres.
const COLOR = computed(() =>
  props.tone === "light" ? "text-cream/90" : "text-dark/70",
);
const SMALL_CAPS = computed(() => [
  "font-body font-normal uppercase tracking-[0.35em]",
  COLOR.value,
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
