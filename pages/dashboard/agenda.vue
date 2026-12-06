<template>
  <!-- [PAGE-DASHBOARD-AGENDA] — Agenda : les disponibilités
       Les créneaux où les clients peuvent réserver un rendez-vous
       (fenêtre « Planifier »), et les exceptions (jour bloqué ou ajouté).
       Avant, ce bloc était dans la fenêtre « Paramètres ». -->
  <div class="flex-1 flex flex-col bg-white">
    <section class="py-6 md:py-8">
      <div class="px-4 md:px-10 max-w-4xl mx-auto w-full space-y-8">
        <p class="text-gray-600">{{ t("dashboard.agenda_intro") }}</p>
        <AvailabilityManager />
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";

definePageMeta({
  ssr: false,
  layout: "dashboard",
  middleware: ["auth-admin"],
  pageTransition: false,
  layoutTransition: false,
});

const { t } = useI18n();

useHead({ title: `${t("dashboard.nav_agenda")} - Boticia` });

// Titre de l'en-tête (components/layout/DashboardHeader.vue)
const pageTitle = useState<string | null>("dashboard-page-title", () => null);
pageTitle.value = t("dashboard.nav_agenda");
</script>
