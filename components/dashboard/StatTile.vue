<template>
  <!-- [COMP-STAT-TILE] — Grosse tuile de couleur de l'accueil
       Un grand nombre et son intitulé : combien de demandes par statut,
       combien d'alertes. Avec `to`, c'est un lien (liste filtrée) ; sans,
       c'est un bouton (ouvre une fenêtre). À 0, la tuile est grise.
       Léger enfoncement à l'appui (sauf « réduire les animations »). -->
  <Button
    :to="to"
    :type="to ? undefined : 'button'"
    class="w-full h-full !rounded-3xl !border-0 !p-4 md:!p-5 text-left
      !font-normal transition-transform duration-100 active:scale-[0.98]
      motion-reduce:active:scale-100 [&>span]:flex [&>span]:flex-col
      [&>span]:gap-1 [&>span]:w-full"
    :class="count === 0 ? TONES.empty : TONES[tone]"
  >
    <span class="flex items-center justify-between gap-2">
      <span class="text-3xl md:text-4xl font-semibold tabular-nums leading-none">
        {{ count }}
      </span>
      <IconLucid v-if="icon" :name="icon" size="md" :stroke-width="1.5" />
    </span>
    <span class="text-sm font-semibold leading-snug">{{ label }}</span>
    <span v-if="detail" class="text-sm leading-snug">{{ detail }}</span>
  </Button>
</template>

<script setup lang="ts">
export type StatTileTone =
  | "new"
  | "contacted"
  | "quote_sent"
  | "signed"
  | "completed"
  | "urgent"
  | "follow_up";

defineProps<{
  count: number;
  label: string;
  tone: StatTileTone;
  detail?: string;
  icon?: string;
  to?: string;
}>();

// Couleurs écrites en entier pour que Tailwind les garde. Mêmes familles
// que les pastilles des statuts (jaune, violet, orange, vert) ; rouge
// plein pour l'urgent, rose pour les relances.
const TONES: Record<StatTileTone | "empty", string> = {
  new: "!bg-yellow-100 !text-yellow-900 hover:!bg-yellow-200",
  contacted: "!bg-purple-100 !text-purple-900 hover:!bg-purple-200",
  quote_sent: "!bg-orange-100 !text-orange-900 hover:!bg-orange-200",
  signed: "!bg-green-100 !text-green-900 hover:!bg-green-200",
  completed: "!bg-green-200 !text-green-900 hover:!bg-green-300",
  urgent: "!bg-red-600 !text-white hover:!bg-red-700",
  follow_up: "!bg-pink-100 !text-pink-900 hover:!bg-pink-200",
  empty: "!bg-cream-dark !text-gray-500 hover:!text-gray-600",
};
</script>
