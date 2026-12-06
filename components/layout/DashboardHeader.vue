<template>
  <!-- [COMP-DASHBOARD-HEADER] — En-tête de « Mon espace Boticia » et menu
       - Accueil du tableau de bord : « Retour au site » à gauche.
       - Pages internes : icône de menu à gauche ; le menu s'ouvre par-dessus
         la page, sans en changer.
       - Au centre, le titre de la page (ex. « Demandes de devis », puis
         « Isabelle & Marc » sur la fiche). À droite, « Mon compte ». -->
  <header class="bg-transparent pt-4 pb-4">
    <div class="px-4 md:px-10">
      <div
        class="rounded-full bg-cream-light px-4 md:px-8 py-3 md:py-4 flex
          items-center justify-between"
      >
        <Button
          v-if="isHome"
          :to="localePath('/')"
          icon="Home"
          icon-only
          :aria-label="t('dashboard.nav_back_to_site')"
          class="!w-10 !h-10 justify-center !bg-cream-dark !text-gray-500
            hover:!text-gray-600"
        />
        <Button
          v-else
          ref="menuButton"
          type="button"
          icon="Menu"
          icon-only
          :aria-label="t('dashboard.nav_open_menu')"
          aria-haspopup="dialog"
          :aria-expanded="menuOpen"
          class="!w-10 !h-10 justify-center !bg-cream-dark !text-gray-500
            hover:!text-gray-600"
          @click="menuOpen = true"
        />

        <div class="text-center min-w-0 px-2">
          <span
            class="font-heading font-medium text-base md:text-xl tracking-tight
              text-dark block truncate"
          >
            {{ pageTitle || t("common.my_space") }}
          </span>
          <span
            v-if="user?.email"
            class="text-xs md:text-sm text-accent truncate max-w-[140px]
              md:max-w-none block"
          >
            {{ pageTitle ? t("common.my_space") : user.email }}
          </span>
        </div>

        <!-- Mon compte : compte connecté et déconnexion -->
        <Button
          type="button"
          icon="User"
          icon-only
          :aria-label="t('dashboard.account_title')"
          aria-haspopup="dialog"
          class="!w-10 !h-10 justify-center !bg-cream-dark !text-gray-500
            hover:!text-gray-600"
          @click="emit('open-account')"
        />
      </div>
    </div>
  </header>

  <!-- [EL-DASHBOARD-MENU] — Menu de navigation, par-dessus la page
       Grande fenêtre : la place sert à hiérarchiser.
       1. Petits boutons pour sortir : « Retour au site », « Mon espace ».
       2. Les 3 rubriques du quotidien : « Mes devis » en grand à gauche,
          « Textes du site » puis « Photos » à droite (ordre de l'accueil).
       3. « Autres » sur 3 colonnes, puis le guide en bas.
       Se ferme : en choisissant une destination, avec Échap, en cliquant
       à côté ou avec « Fermer ». La rubrique ouverte est en noir. -->
  <BaseModal
    :is-open="menuOpen"
    :title="t('dashboard.nav_menu_title')"
    :close-button-text="t('common.close')"
    @close="closeMenu"
  >
    <nav
      :aria-label="t('dashboard.nav_menu_title')"
      class="max-w-5xl mx-auto space-y-10"
    >
      <!-- Sortir du menu vers le site ou l'accueil du tableau de bord -->
      <div class="flex flex-wrap gap-3">
        <Button
          :to="localePath('/')"
          icon="Home"
          data-autofocus
          class="!px-5 !py-2.5 text-sm !text-dark"
          @click="closeMenu"
        >
          {{ t("dashboard.nav_back_to_site") }}
        </Button>
        <Button
          :to="localePath('/dashboard')"
          icon="LayoutDashboard"
          :variant="activeSection === 'home' ? 'primary' : 'default'"
          :aria-current="activeSection === 'home' ? 'page' : undefined"
          class="!px-5 !py-2.5 text-sm"
          :class="activeSection === 'home' ? '' : '!text-dark'"
          @click="closeMenu"
        >
          {{ t("common.my_space") }}
        </Button>
      </div>

      <!-- Rubriques du quotidien -->
      <div class="grid gap-4 md:grid-cols-2 md:grid-rows-2">
        <!-- Mes devis : « Retour aux demandes de devis » depuis une
             fiche. Même place, même destination (la liste). -->
        <DashboardNavCard
          class="md:row-span-2"
          large
          :to="localePath('/dashboard/quotes')"
          icon="FileText"
          :title="
            isQuoteDetail
              ? t('dashboard.nav_back_to_quotes')
              : t('dashboard.nav_quotes')
          "
          :description="t('dashboard.nav_quotes_desc')"
          :active="activeSection === 'quotes'"
          @click="closeMenu"
        />
        <!-- Ouvre l'accueil du site en mode modification des textes.
             Même ordre que l'accueil : textes, puis photos. -->
        <DashboardNavCard
          :to="textEditPath"
          icon="Pencil"
          :title="t('dashboard.nav_text_edit')"
          :description="t('dashboard.page_site_texts_desc')"
          :status="
            textEditActive ? t('dashboard.text_edit_active') : undefined
          "
          @click="closeMenu"
        />
        <DashboardNavCard
          :to="localePath('/dashboard/galleries')"
          icon="Images"
          :title="t('dashboard.nav_photos')"
          :description="t('dashboard.nav_photos_desc')"
          :active="activeSection === 'photos'"
          @click="closeMenu"
        />
      </div>

      <!-- Autres -->
      <section aria-labelledby="dashboard-menu-others" class="space-y-4">
        <h4
          id="dashboard-menu-others"
          class="text-xs font-semibold uppercase tracking-[0.2em]
            text-gray-500"
        >
          {{ t("dashboard.nav_others") }}
        </h4>
        <div class="grid gap-4 sm:grid-cols-3">
          <DashboardNavCard
            :to="localePath('/dashboard/personalisation')"
            icon="Palette"
            :title="t('dashboard.nav_personalisation')"
            :description="t('dashboard.nav_personalisation_desc')"
            :active="activeSection === 'personalisation'"
            @click="closeMenu"
          />
          <DashboardNavCard
            :to="localePath('/dashboard/agenda')"
            icon="Calendar"
            :title="t('dashboard.nav_agenda')"
            :description="t('dashboard.nav_agenda_desc')"
            :active="activeSection === 'agenda'"
            @click="closeMenu"
          />
          <DashboardNavCard
            :to="localePath('/dashboard/avis')"
            icon="Star"
            :title="t('dashboard.nav_reviews')"
            :description="t('dashboard.page_testimonials_desc')"
            :active="activeSection === 'reviews'"
            @click="closeMenu"
          />
        </div>
        <DashboardNavCard
          :to="localePath('/dashboard/guide')"
          icon="BookOpen"
          :title="t('dashboard.nav_guide')"
          :description="t('dashboard.nav_guide_desc')"
          :active="activeSection === 'guide'"
          @click="closeMenu"
        />
      </section>
    </nav>
  </BaseModal>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";

const emit = defineEmits<{ "open-account": [] }>();

const { t } = useI18n();
const user = useSupabaseUser();
const localePath = useLocalePath();
const route = useRoute();
const getRouteBaseName = useRouteBaseName();

// Titre envoyé par chaque page du tableau de bord
const pageTitle = useState<string | null>("dashboard-page-title", () => null);

// Rubrique d'après la route (pas d'après le titre affiché)
type Section =
  | "home"
  | "quotes"
  | "photos"
  | "personalisation"
  | "agenda"
  | "reviews"
  | "guide";
const SECTIONS: Record<string, Section> = {
  dashboard: "home",
  "dashboard-quotes": "quotes",
  "dashboard-quotes-id": "quotes",
  "dashboard-galleries": "photos",
  "dashboard-personalisation": "personalisation",
  "dashboard-agenda": "agenda",
  "dashboard-avis": "reviews",
  "dashboard-guide": "guide",
};
const routeName = computed(() => getRouteBaseName(route) ?? "");
const activeSection = computed(() => SECTIONS[routeName.value]);
const isHome = computed(() => routeName.value === "dashboard");
const isQuoteDetail = computed(() => routeName.value === "dashboard-quotes-id");

// Mode modification des textes ouvert : la carte passe en vert
const { active: textEditActive } = useTextEditMode();
const textEditPath = computed(
  () => `${localePath("/")}?${TEXT_EDIT_QUERY}=1`,
);

// --- Menu --------------------------------------------------------------

const menuOpen = ref(false);
const menuButton = ref<{ $el?: HTMLElement } | null>(null);

// Fermé sans changer de page : le focus revient sur l'icône de menu
const closeMenu = async () => {
  if (!menuOpen.value) return;
  menuOpen.value = false;
  await nextTick();
  menuButton.value?.$el?.focus?.();
};

// Une destination choisie : le menu se ferme
watch(
  () => route.fullPath,
  () => (menuOpen.value = false),
);
</script>
