<template>
  <section class="py-20 md:py-28 bg-white">
    <div class="container mx-auto px-6">
      <!-- Section header -->
      <div class="text-center mb-16">
        <span class="section-tagline">
          {{ $t("alacarte.tagline") }}
        </span>
        <h2 class="section-title-lg">
          {{ $t("alacarte.title") }}
        </h2>
        <p class="para-lead mt-4 max-w-2xl mx-auto">
          {{ $t("alacarte.subtitle") }}
        </p>
      </div>

      <!-- Categories -->
      <div
        class="grid grid-cols-1 md:grid-cols-3 gap-6
               max-w-6xl mx-auto"
      >
        <!-- Cartes beiges remises à la demande de Laëtitia (déc. 2026),
             angles droits comme le reste de la refonte -->
        <div
          v-for="(group, index) in groups"
          :key="index"
          class="px-8 py-10 bg-cream-light text-center flex flex-col"
        >
          <IconPhosphor
            :name="group.icon"
            size="lg"
            class="mx-auto text-dark mb-4"
          />
          <h3 class="plan-name mb-6">
            {{ group.name }}
          </h3>
          <ul class="space-y-3 text-left flex-1">
            <li
              v-for="item in group.items"
              :key="item.id"
              class="flex items-start gap-3"
            >
              <!-- Petit trait fin à la place de la puce ronde -->
              <span class="mt-3 w-3 h-px bg-dark/40 shrink-0" />
              <span class="para">{{ item.text }}</span>
            </li>
          </ul>
          <SiteTextListAdd :list-id="group.listId" />
        </div>
      </div>

    </div>
  </section>
</template>

<script setup>
import { useI18n } from "vue-i18n";
import { useSiteTextList } from "~/composables/useSiteTexts";

const { t } = useI18n();

// Listes complétables par Laëtitia (utils/site-text-lists.ts)
const weddingItems = useSiteTextList("alacarte.wedding");
const businessItems = useSiteTextList("alacarte.business");
const workshopItems = useSiteTextList("alacarte.workshop");

// Bloc « Décoration florale » : textes de Laëtitia (MODIF SITE, nov. 2026),
// sans appel à l'action en bas du bloc, à sa demande.
const groups = computed(() => [
  {
    icon: "Heart",
    name: t("alacarte.wedding_title"),
    listId: "alacarte.wedding",
    items: weddingItems.value,
  },
  {
    icon: "FlowerTulip",
    name: t("alacarte.business_title"),
    listId: "alacarte.business",
    items: businessItems.value,
  },
  {
    icon: "Sparkle",
    name: t("alacarte.workshop_title"),
    listId: "alacarte.workshop",
    items: workshopItems.value,
  },
]);
</script>
