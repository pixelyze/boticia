<template>
  <!-- [COMP-DASHBOARD-NAV-CARD] — Carte du tableau de bord (menu, accueil)
       Icône, titre, phrase courte, alignés à gauche. Fond crème léger et
       contour fin (le blanc se voyait trop peu) ; crème plus soutenu au
       survol. La rubrique ouverte est
       en noir. Léger enfoncement à l'appui (sauf « réduire les
       animations »). Sans `to`, c'est un bouton.
       `wide` : icône à côté du titre, et un contenu en dessous sur toute
       la largeur (slot : semaine de l'agenda, astuce du guide…).
       `status` : un mode est en cours (ex. modification des textes).
       Bordure verte et petite étiquette verte en haut à droite. -->
  <Button
    :to="to"
    :type="to ? undefined : 'button'"
    :variant="active ? 'primary' : 'default'"
    :aria-current="active ? 'page' : undefined"
    class="relative w-full h-full !flex !items-start !justify-start !gap-4
      text-left !rounded-3xl !border
      !transition-[transform,background-color,border-color] !duration-150
      active:scale-[0.98] motion-reduce:active:scale-100 [&>span]:flex-1
      [&>span]:min-w-0"
    :class="[
      large ? '!p-6 md:!p-8' : '!p-5',
      active
        ? ''
        : status
          ? `!border-2 !bg-cream/40 !text-dark !border-green-600
              hover:!bg-cream hover:!border-green-700`
          : `!bg-cream/40 !text-dark !border-dark/20 hover:!bg-cream
              hover:!border-dark/30`,
    ]"
    @click="emit('click')"
  >
    <Tag
      v-if="status && !active"
      variant="success"
      class="absolute top-4 right-4 !px-2.5 !py-0.5 !text-xs"
    >
      <span class="flex items-center gap-1.5">
        <span class="w-1.5 h-1.5 rounded-full bg-green-600" aria-hidden="true" />
        {{ status }}
      </span>
    </Tag>
    <span
      class="flex flex-col gap-4"
      :class="large ? 'md:gap-10' : ''"
    >
      <span
        class="flex gap-4"
        :class="wide ? 'flex-row items-center' : 'flex-col'"
      >
        <span
          class="flex items-center justify-center rounded-2xl shrink-0"
          :class="[
            large ? 'w-14 h-14' : 'w-11 h-11',
            active ? 'bg-white/10' : 'bg-cream-dark',
          ]"
        >
          <IconLucid
            :name="icon"
            :size="large ? 'lg' : 'md'"
            :stroke-width="1.5"
            :class="active ? 'text-cream' : 'text-dark'"
          />
        </span>
        <span class="block">
          <span
            class="block font-semibold leading-tight"
            :class="large ? 'text-xl md:text-2xl tracking-tight' : 'text-base'"
          >
            {{ title }}
          </span>
          <span
            v-if="description"
            class="block mt-1 text-sm font-normal leading-snug"
            :class="active ? 'text-cream' : 'text-gray-600'"
          >
            {{ description }}
          </span>
        </span>
      </span>
      <span v-if="$slots.default" class="block w-full font-normal">
        <slot />
      </span>
    </span>
  </Button>
</template>

<script setup lang="ts">
defineProps<{
  to?: string;
  icon: string;
  title: string;
  description?: string;
  /** Rubrique ouverte */
  active?: boolean;
  /** Carte principale (Mes devis) */
  large?: boolean;
  /** Icône à côté du titre, contenu en dessous (slot) */
  wide?: boolean;
  /** Mode en cours : texte de l'étiquette verte (ex. « Activé ») */
  status?: string;
}>();

const emit = defineEmits<{ click: [] }>();
</script>
