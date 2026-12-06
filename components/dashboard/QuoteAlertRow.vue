<template>
  <!-- [COMP-QUOTE-ALERT-ROW] — Une ligne des blocs « Urgent » et
       « À relancer » de l'accueil. Ouvre la fiche de la demande.
       `urgent` : texte rouge sur fond blanc (dans le bloc rouge).
       Sinon : texte foncé sur fond crème (dans le bloc blanc). -->
  <Button
    :to="to"
    right-icon="ChevronRight"
    class="w-full !rounded-2xl !border-0 !px-4 !py-3 text-left text-sm
      !font-normal [&>span]:flex-1 [&>span]:min-w-0"
    :class="
      urgent
        ? '!bg-white !text-red-700 hover:!bg-red-100'
        : '!bg-cream-light !text-dark hover:!bg-cream'
    "
  >
    <span class="block font-medium">{{ title }}</span>
    <span
      v-if="detail"
      class="block mt-0.5"
      :class="urgent ? 'text-red-600' : 'text-gray-600'"
    >
      {{ detail }}
    </span>
  </Button>
</template>

<script setup lang="ts">
defineProps<{
  to: string;
  title: string;
  detail?: string;
  urgent?: boolean;
}>();
</script>
