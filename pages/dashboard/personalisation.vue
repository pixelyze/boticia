<template>
  <!-- [PAGE-DASHBOARD-PERSONALISATION] — Photo d'accueil et couleurs
       2 colonnes sur grand écran, une carte par sujet :
       - à gauche : la photo d'accueil ;
       - à droite : les 2 couleurs du site, avec un aperçu en direct.
       Plus de logo : le site et les mails affichent le nom en texte.
       Chaque choix est enregistré tout de suite. -->
  <div class="flex-1 flex flex-col bg-white">
    <section class="py-6 md:py-8">
      <div class="px-4 md:px-10 max-w-6xl mx-auto w-full">
        <div class="mb-8">
          <p class="text-gray-600">{{ t("dashboard.personalisation_intro") }}</p>
          <p class="text-sm text-gray-500 mt-1">
            {{ t("dashboard.cache_notice") }}
          </p>
        </div>

        <div class="grid gap-6 lg:grid-cols-2 lg:items-start">
          <!-- Colonne gauche -->
          <div class="space-y-6">
            <!-- [EL-PERSO-HERO] — Photo d'accueil : grand aperçu, puis le
                 bouton pour la changer -->
            <section :class="CARD" aria-labelledby="perso-hero">
              <h2 id="perso-hero" :class="CARD_TITLE">
                {{ t("dashboard.hero_photo_title") }}
              </h2>
              <p class="text-sm text-gray-600 mt-1">
                {{ t("dashboard.hero_photo_desc") }}
              </p>
              <div
                class="mt-5 aspect-[16/9] rounded-2xl overflow-hidden bg-cream"
              >
                <img
                  :src="heroMissing ? DEFAULT_HERO : heroImage"
                  :alt="t('dashboard.hero_photo_title')"
                  class="w-full h-full object-cover"
                  @error="heroMissing = true"
                />
              </div>
              <p
                v-if="heroMissing"
                class="flex items-start gap-2 text-red-600 text-sm mt-3"
                role="alert"
              >
                <IconLucid
                  name="AlertTriangle"
                  size="xs"
                  class="text-red-600 shrink-0 mt-0.5"
                />
                {{ t("dashboard.hero_photo_missing") }}
              </p>
              <div class="flex flex-wrap items-center gap-3 mt-4">
                <!-- Un <label> autour du champ fichier : le clic ouvre le
                     sélecteur de fichiers. Même allure que Button primary. -->
                <label
                  class="inline-flex items-center gap-2 px-6 py-2.5 rounded-full
                    border-2 border-dark bg-dark text-cream text-sm font-medium
                    cursor-pointer hover:bg-dark/80 transition-colors
                    focus-within:ring-2 focus-within:ring-dark/30"
                >
                  <IconLucid
                    :name="uploadingHero ? 'Loader2' : 'Upload'"
                    size="sm"
                    :class="uploadingHero ? 'animate-spin' : ''"
                  />
                  {{ t("dashboard.hero_photo_upload") }}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    class="sr-only"
                    :disabled="uploadingHero"
                    @change="handleHeroUpload"
                  />
                </label>
                <p v-if="heroSuccess" class="text-green-700 text-sm">
                  {{ t("dashboard.hero_photo_success") }}
                </p>
              </div>
            </section>
          </div>

          <!-- Colonne droite -->
          <div class="space-y-6">
            <!-- [EL-PERSO-COLORS] — Les 2 couleurs du site et leur aperçu -->
            <section :class="CARD" aria-labelledby="perso-colors">
              <h2 id="perso-colors" :class="CARD_TITLE">
                {{ t("dashboard.colors_title") }}
              </h2>

              <!-- Aperçu en direct : le fond (couleur d'ambiance) et le
                   petit titre (couleur des textes) -->
              <div
                class="mt-5 rounded-2xl px-6 py-8 text-center"
                :style="{ backgroundColor: selectedTheme?.hex }"
                aria-hidden="true"
              >
                <p
                  class="text-xs font-semibold uppercase tracking-[0.25em]"
                  :style="{ color: selectedAccent?.hex }"
                >
                  {{ t("dashboard.colors_preview_kicker") }}
                </p>
                <p class="font-heading text-2xl text-dark mt-2">
                  {{ t("dashboard.colors_preview_title") }}
                </p>
              </div>

              <!-- Couleur d'ambiance -->
              <div class="mt-6" role="group" aria-labelledby="perso-theme">
                <h3 id="perso-theme" class="text-sm font-semibold text-dark">
                  {{ t("dashboard.theme_title") }}
                </h3>
                <p class="text-sm text-gray-600 mt-0.5">
                  {{ t("dashboard.theme_desc") }}
                </p>
                <div class="grid grid-cols-6 gap-2 mt-3">
                  <button
                    v-for="color in themeColors"
                    :key="color.key"
                    type="button"
                    :aria-pressed="selectedTheme?.key === color.key"
                    :title="color.description"
                    class="flex flex-col items-center gap-1.5 rounded-xl py-2
                      hover:bg-gray-50 transition-colors"
                    @click="selectThemeColor(color)"
                  >
                    <span
                      :class="[
                        SWATCH,
                        selectedTheme?.key === color.key
                          ? SELECTED
                          : UNSELECTED,
                      ]"
                      :style="{ backgroundColor: color.hex }"
                    >
                      <IconLucid
                        v-if="selectedTheme?.key === color.key"
                        name="Check"
                        size="sm"
                        class="text-dark"
                      />
                    </span>
                    <span
                      class="text-xs leading-tight text-center"
                      :class="
                        selectedTheme?.key === color.key
                          ? 'text-dark font-semibold'
                          : 'text-gray-600'
                      "
                    >
                      {{ color.name }}
                    </span>
                  </button>
                </div>
              </div>

              <!-- Couleur des textes d'accent -->
              <div
                class="mt-6 pt-6 border-t border-dark/10"
                role="group"
                aria-labelledby="perso-accent"
              >
                <h3 id="perso-accent" class="text-sm font-semibold text-dark">
                  {{ t("dashboard.accent_title") }}
                </h3>
                <p class="text-sm text-gray-600 mt-0.5">
                  {{ t("dashboard.accent_desc") }}
                </p>
                <div class="grid grid-cols-4 sm:grid-cols-7 gap-2 mt-3">
                  <button
                    v-for="color in accentColors"
                    :key="color.key"
                    type="button"
                    :aria-pressed="selectedAccent?.key === color.key"
                    :title="color.description"
                    class="flex flex-col items-center gap-1.5 rounded-xl py-2
                      hover:bg-gray-50 transition-colors"
                    @click="selectAccentColor(color)"
                  >
                    <span
                      :class="[
                        SWATCH,
                        selectedAccent?.key === color.key
                          ? SELECTED
                          : UNSELECTED,
                      ]"
                      :style="{ backgroundColor: color.hex }"
                    >
                      <IconLucid
                        v-if="selectedAccent?.key === color.key"
                        name="Check"
                        size="sm"
                        class="text-white"
                      />
                    </span>
                    <span
                      class="text-xs leading-tight text-center"
                      :class="
                        selectedAccent?.key === color.key
                          ? 'text-dark font-semibold'
                          : 'text-gray-600'
                      "
                    >
                      {{ color.name }}
                    </span>
                  </button>
                </div>
              </div>
            </section>

          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">

import type { ThemeColor } from "~/composables/useSiteTheme";

definePageMeta({
  ssr: false,
  layout: "dashboard",
  middleware: ["auth-admin"],
  pageTransition: false,
  layoutTransition: false,
});

const { compress } = useImageCompression();

// Theme
const { theme: siteTheme, colors: themeColors, setTheme: setSiteTheme } = useSiteTheme();
const selectedTheme = computed(() => siteTheme.value);

async function selectThemeColor(color: ThemeColor) {
  setSiteTheme(color);
  try {
    await $fetch("/api/cms/config", {
      method: "POST",
      body: { key: "site_theme", category: "branding", value: { key: color.key } },
    });
  } catch (err) {
    console.error("Error saving theme:", err);
  }
}

// Couleur des textes d'accent
const {
  accent: siteAccent,
  accentColors,
  setAccent: setSiteAccent,
} = useSiteTheme();
const selectedAccent = computed(() => siteAccent.value);

async function selectAccentColor(color: ThemeColor) {
  setSiteAccent(color);
  try {
    await $fetch("/api/cms/config", {
      method: "POST",
      body: {
        key: "site_accent",
        category: "branding",
        value: { key: color.key },
      },
    });
  } catch (err) {
    console.error("Error saving accent color:", err);
  }
}

// Styles partagés des cartes et des cases à choisir
const CARD = "rounded-3xl border border-dark/10 bg-white p-6 md:p-8";
const CARD_TITLE = "font-heading text-xl text-dark";
const SWATCH =
  "w-11 h-11 rounded-full flex items-center justify-center " +
  "border border-dark/10 transition-shadow";
// Choisi : anneau noir décalé. Sinon : anneau léger au survol.
const SELECTED = "ring-2 ring-dark ring-offset-2";
const UNSELECTED = "hover:ring-2 hover:ring-dark/20 hover:ring-offset-2";
const DEFAULT_HERO = "/bouquet_mariee_boticia._1.webp";

const { t } = useI18n();

// Titre de l'en-tête (components/layout/DashboardHeader.vue)
const pageTitle = useState<string | null>("dashboard-page-title", () => null);
pageTitle.value = t("dashboard.nav_personalisation");
useHead({ title: `${t("dashboard.nav_personalisation")} - Boticia` });

// Hero photo
const heroImage = ref(DEFAULT_HERO);
const uploadingHero = ref(false);
const heroSuccess = ref(false);
// Fichier de la photo introuvable : la page d'accueil affiche la photo par
// défaut ; on le dit ici pour qu'elle en choisisse une nouvelle.
const heroMissing = ref(false);

async function fetchHeroImage() {
  try {
    const { data } = await $fetch<{ data: { value: any } }>("/api/cms/config", {
      params: { key: "hero_image" },
    });
    if (data?.value?.url) heroImage.value = data.value.url;
  } catch {}
}

async function handleHeroUpload(event: Event) {
  const input = event.target as HTMLInputElement;
  const rawFile = input.files?.[0];
  if (!rawFile) return;

  uploadingHero.value = true;
  heroSuccess.value = false;
  try {
    const token = useSupabaseSession().value?.access_token;
    if (!token) return;
    const file = await compress(rawFile);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("kind", "photo");
    const uploadRes = await $fetch<{ success: boolean; data: { path: string; url: string } }>("/api/cms/logos/upload", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
    if (uploadRes?.data?.url) {
      await $fetch("/api/cms/config", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: { key: "hero_image", category: "homepage", value: { url: uploadRes.data.url } },
      });
      heroImage.value = uploadRes.data.url;
      heroMissing.value = false;
      heroSuccess.value = true;
      setTimeout(() => { heroSuccess.value = false; }, 3000);
    }
  } catch (err) {
    console.error("Error uploading hero photo:", err);
  } finally {
    uploadingHero.value = false;
    input.value = "";
  }
}

onMounted(async () => {
  await fetchHeroImage();
});
</script>
