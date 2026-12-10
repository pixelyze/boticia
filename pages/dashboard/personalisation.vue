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

            <!-- [EL-PERSO-HERO-LAYOUT] — Mise en page du haut de l'accueil :
                 une barre à 3 cases pour changer l'aperçu, une grande
                 prévisualisation, puis « Appliquer » pour mettre le choix
                 sur le site. La prévisualisation est l'accueil du site, affiché
                 dans un cadre de 1440 × 900 réduit à la largeur de la carte
                 (« ?apercu=… », voir useHeroLayout). -->
            <section :class="CARD" aria-labelledby="perso-hero-layout">
              <h2 id="perso-hero-layout" :class="CARD_TITLE">
                {{ t("dashboard.hero_layout_title") }}
              </h2>
              <p class="text-sm text-gray-600 mt-1">
                {{ t("dashboard.hero_layout_desc") }}
              </p>
              <!-- Le choix d'abord : une barre à 3 cases. Une case change
                   seulement l'aperçu. Le point vert « En ligne » marque la
                   mise en page du site. -->
              <div
                class="grid grid-cols-3 gap-1 mt-5 p-1 rounded-2xl border
                  border-dark/15 bg-white"
                role="group"
                :aria-label="t('dashboard.hero_layout_title')"
              >
                <Button
                  v-for="option in HERO_LAYOUTS"
                  :key="option"
                  type="button"
                  :aria-pressed="String(shownLayout === option)"
                  class="justify-center !px-2 !py-2 !rounded-xl !shadow-none
                    text-sm"
                  :class="
                    shownLayout === option
                      ? '!bg-dark !text-cream !border-dark'
                      : '!bg-white !text-dark !border-transparent hover:!bg-gray-100'
                  "
                  @click="chooseLayout(option)"
                >
                  <span class="flex flex-col items-center leading-tight">
                    <span>{{ layoutName(option) }}</span>
                    <span
                      class="flex items-center gap-1 mt-1 text-[11px]"
                      :class="[
                        option === heroLayout ? '' : 'invisible',
                        shownLayout === option
                          ? 'text-green-300'
                          : 'text-green-700',
                      ]"
                    >
                      <span class="w-1.5 h-1.5 rounded-full bg-green-500" />
                      {{ t("dashboard.hero_layout_live") }}
                    </span>
                  </span>
                </Button>
              </div>

              <!-- Aperçu, avec une étiquette : « En ligne » ou « Aperçu » -->
              <div class="relative mt-4">
                <div
                  ref="layoutPreviewBox"
                  class="relative aspect-[16/10] rounded-2xl overflow-hidden
                    bg-cream-light border border-dark/10"
                  aria-hidden="true"
                >
                  <iframe
                    :key="`${shownLayout}-${previewKey}`"
                    :src="`/${locale}?apercu=${shownLayout}`"
                    title=""
                    tabindex="-1"
                    class="absolute top-0 left-0 w-[1440px] h-[900px]
                      origin-top-left pointer-events-none border-0
                      transition-opacity duration-300"
                    :class="previewReady ? 'opacity-100' : 'opacity-0'"
                    :style="{ transform: `scale(${previewScale})` }"
                    @load="onPreviewLoad"
                  />
                </div>
                <span
                  class="absolute top-3 left-3 flex items-center gap-1.5 px-2.5
                    py-1 rounded-full bg-white text-xs font-medium shadow-sm"
                  :class="isPreviewing ? 'text-gray-700' : 'text-green-700'"
                >
                  <span
                    class="w-1.5 h-1.5 rounded-full"
                    :class="isPreviewing ? 'bg-gray-400' : 'bg-green-500'"
                  />
                  {{
                    isPreviewing
                      ? t("dashboard.hero_layout_preview_badge")
                      : t("dashboard.hero_layout_live")
                  }}
                </span>
              </div>
              <p class="text-sm text-gray-600 mt-3">
                {{ t(`dashboard.hero_layout_${shownLayout}_desc`) }}
              </p>

              <!-- Actions, toujours à la même place : « Appliquer » (grisé
                   quand l'aperçu est déjà en ligne) et « Revenir à… »
                   (caché, mais sa place gardée). Dessous, une phrase dit où
                   on en est. -->
              <div class="mt-5 pt-5 border-t border-dark/10">
                <div class="flex flex-wrap items-center gap-x-5 gap-y-2">
                  <Button
                    variant="primary"
                    type="button"
                    class="!px-6 !py-2.5 text-sm"
                    :disabled="!isPreviewing"
                    :loading="layoutSaving"
                    @click="applyHeroLayout"
                  >
                    {{
                      layoutSaving
                        ? t("dashboard.hero_layout_saving")
                        : isPreviewing
                          ? t("dashboard.hero_layout_apply", {
                              name: layoutName(shownLayout),
                            })
                          : t("dashboard.hero_layout_apply_idle")
                    }}
                  </Button>
                  <Button
                    variant="ghost"
                    type="button"
                    class="text-sm"
                    :class="isPreviewing && !layoutSaving ? '' : 'invisible'"
                    @click="chooseLayout(heroLayout)"
                  >
                    {{
                      t("dashboard.hero_layout_revert", {
                        name: layoutName(heroLayout),
                      })
                    }}
                  </Button>
                </div>

                <div class="mt-3 min-h-[1.25rem]" aria-live="polite">
                  <p
                    v-if="layoutError"
                    class="flex items-center gap-2 text-sm text-red-700"
                  >
                    <IconLucid
                      name="AlertCircle"
                      size="xs"
                      class="text-red-700"
                    />
                    {{ t("dashboard.hero_layout_error") }}
                  </p>
                  <div
                    v-else-if="layoutSaved"
                    class="flex flex-wrap items-center gap-x-3 gap-y-1"
                  >
                    <p class="flex items-center gap-2 text-sm text-green-700">
                      <IconLucid
                        name="Check"
                        size="xs"
                        class="text-green-700"
                      />
                      {{ t("dashboard.hero_layout_saved") }}
                    </p>
                    <Button
                      variant="ghost"
                      :href="`/${locale}`"
                      target="_blank"
                      rel="noopener"
                      right-icon="ExternalLink"
                      class="text-sm"
                    >
                      {{ t("dashboard.hero_layout_view_site") }}
                    </Button>
                  </div>
                  <p v-else-if="isPreviewing" class="text-sm text-gray-600">
                    {{
                      t("dashboard.hero_layout_preview_hint", {
                        name: layoutName(heroLayout),
                      })
                    }}
                  </p>
                  <p v-else class="text-sm text-gray-600">
                    {{ t("dashboard.hero_layout_current") }}
                  </p>
                </div>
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

            <!-- [EL-PERSO-FONT] — Polices du site : une case par duo
                 (titres et textes), écrite dans ses polices. Un clic
                 l'applique au site, comme les couleurs. -->
            <section :class="CARD" aria-labelledby="perso-font">
              <h2 id="perso-font" :class="CARD_TITLE">
                {{ t("dashboard.font_title") }}
              </h2>
              <p class="text-sm text-gray-600 mt-1">
                {{ t("dashboard.font_desc") }}
              </p>
              <div
                class="grid grid-cols-[repeat(auto-fit,minmax(10rem,1fr))]
                  gap-2 mt-5"
                role="group"
                :aria-label="t('dashboard.font_title')"
              >
                <Button
                  v-for="font in headingFonts"
                  :key="font.key"
                  type="button"
                  :aria-pressed="String(selectedFont.key === font.key)"
                  class="!flex-col !items-start !gap-1 !px-4 !py-4
                    !rounded-2xl !shadow-none text-left"
                  :class="
                    selectedFont.key === font.key
                      ? '!border-dark !border-2 !bg-white'
                      : '!border-dark/15 !bg-white hover:!border-dark/40'
                  "
                  @click="selectHeadingFont(font)"
                >
                  <span
                    class="text-2xl leading-tight text-dark normal-case
                      tracking-normal"
                    :style="{
                      fontFamily: font.family,
                      fontWeight: 400,
                    }"
                  >
                    {{ t("dashboard.font_sample") }}
                  </span>
                  <span
                    class="flex items-center gap-1.5 text-xs text-dark
                      font-semibold normal-case tracking-normal"
                  >
                    <IconLucid
                      v-if="selectedFont.key === font.key"
                      name="Check"
                      size="sm"
                      class="text-dark"
                    />
                    {{ font.name }}
                  </span>
                  <!-- Description écrite dans la police des textes du duo -->
                  <span
                    class="text-sm text-gray-600 font-normal normal-case
                      tracking-normal"
                    :style="{ fontFamily: font.body }"
                  >
                    {{ font.description }}
                  </span>
                </Button>
              </div>
            </section>

          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">

import type { HeadingFont, ThemeColor } from "~/composables/useSiteTheme";
import { HERO_LAYOUTS, type HeroLayout } from "~/composables/useHeroLayout";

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
    refreshPreviews();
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
    refreshPreviews();
  } catch (err) {
    console.error("Error saving accent color:", err);
  }
}

// Police des titres : enregistrée tout de suite, comme les couleurs
const {
  headingFont: selectedFont,
  headingFonts,
  setHeadingFont,
} = useSiteTheme();

async function selectHeadingFont(font: HeadingFont) {
  setHeadingFont(font);
  try {
    await $fetch("/api/cms/config", {
      method: "POST",
      body: {
        key: "site_heading_font",
        category: "branding",
        value: { key: font.key },
      },
    });
    refreshPreviews();
  } catch (err) {
    console.error("Error saving heading font:", err);
  }
}

// Mise en page du haut de l'accueil. Les boutons changent l'aperçu
// (previewLayout) ; « Appliquer » l'enregistre pour le site.
const { layout: heroLayout, setLayout: setHeroLayout } = useHeroLayout();
const previewLayout = ref<HeroLayout | null>(null);
const shownLayout = computed(() => previewLayout.value ?? heroLayout.value);
const layoutSaved = ref(false);

const layoutSaving = ref(false);
const layoutError = ref(false);
const isPreviewing = computed(() => shownLayout.value !== heroLayout.value);
const layoutName = (key: HeroLayout) => t(`dashboard.hero_layout_${key}`);

// Une case de la barre : change l'aperçu et efface le dernier message
function chooseLayout(option: HeroLayout) {
  previewLayout.value = option === heroLayout.value ? null : option;
  layoutSaved.value = false;
  layoutError.value = false;
}

async function applyHeroLayout() {
  if (layoutSaving.value || !isPreviewing.value) return;
  const value = shownLayout.value;
  layoutSaving.value = true;
  layoutError.value = false;
  try {
    await $fetch("/api/cms/config", {
      method: "POST",
      body: { key: "hero_layout", category: "branding", value: { key: value } },
    });
    setHeroLayout(value);
    previewLayout.value = null;
    // Reste affiché (avec « Voir le site ») jusqu'au prochain choix
    layoutSaved.value = true;
  } catch (err) {
    console.error("Error saving hero layout:", err);
    layoutError.value = true;
  } finally {
    layoutSaving.value = false;
  }
}

// Prévisualisation : l'accueil en 1440 × 900, réduit à la largeur de la
// carte
const PREVIEW_WIDTH = 1440;
const layoutPreviewBox = ref<HTMLElement | null>(null);
const previewScale = ref(0.3);
let previewObserver: ResizeObserver | null = null;
onMounted(() => {
  if (!layoutPreviewBox.value) return;
  previewObserver = new ResizeObserver(([entry]) => {
    previewScale.value = entry.contentRect.width / PREVIEW_WIDTH;
  });
  previewObserver.observe(layoutPreviewBox.value);
});
onBeforeUnmount(() => previewObserver?.disconnect());
// Nouvelle photo ou nouvelle couleur : on recharge les aperçus
const previewKey = ref(0);

// L'aperçu reste caché pendant son chargement : il s'affiche quand tout
// y est figé (classe « apercu-fige », voir useHeroLayout et main.css).
// Au plus tard après 2 secondes.
const previewReady = ref(false);
watch(
  () => `${shownLayout.value}-${previewKey.value}`,
  () => {
    previewReady.value = false;
  },
);
function onPreviewLoad(event: Event) {
  const frame = event.target as HTMLIFrameElement;
  const startedAt = Date.now();
  const check = () => {
    const still = frame.contentDocument?.documentElement.classList.contains(
      "apercu-fige",
    );
    if (still || Date.now() - startedAt > 2000) {
      previewReady.value = true;
      return;
    }
    requestAnimationFrame(check);
  };
  check();
}
const refreshPreviews = () => {
  previewKey.value += 1;
};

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

const { t, locale } = useI18n();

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
      refreshPreviews();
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
