<template>
  <!-- [COMP-SITE-TEXT-LIST-ADD] — « Ajouter un élément » sous une liste
       Visible seulement en mode modification, tant que la liste n'a pas
       son nombre maximum d'éléments. Ouvre la fenêtre d'un nouvel élément. -->
  <div
    v-if="active && canAdd"
    data-site-text-ui
    class="mt-4"
    :class="{ 'col-span-full': inGrid }"
  >
    <Button
      type="button"
      variant="ghost"
      icon="Plus"
      class="!border-2 !border-dashed !border-accent !text-accent
        !rounded-none !px-4 !py-2 text-sm"
      @click="request = listId"
    >
      {{ t("site_texts.add_item") }}
    </Button>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import {
  SITE_TEXT_LISTS,
  currentListItems,
} from "~/utils/site-text-lists";
import {
  useSiteTextListAddRequest,
  useSiteTextLists,
  useSiteTextMarkers,
} from "~/composables/useSiteTexts";

const props = defineProps<{
  listId: string;
  /** Placé dans une grille : prend toute la largeur */
  inGrid?: boolean;
}>();

const { t } = useI18n();
const { active } = useTextEditMode();
const lists = useSiteTextLists();
const markers = useSiteTextMarkers();
const request = useSiteTextListAddRequest();

// Les marques n'existent qu'une fois l'outil prêt (textes chargés)
const canAdd = computed(
  () =>
    markers.value !== null &&
    currentListItems(lists.value, props.listId).length <
      SITE_TEXT_LISTS[props.listId].max,
);
</script>
