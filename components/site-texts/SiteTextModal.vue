<template>
  <!-- [COMP-SITE-TEXT-MODAL] — Fenêtre de modification d'un texte du site
       Grande fenêtre qui monte du bas, comme la note de la fiche devis :
       le texte s'écrit sans cadre, comme une page. La page suit la saisie
       en direct (aperçu). 2 onglets, français et anglais ; le japonais
       affiche le texte anglais modifié. Pour un élément de liste : ses
       parties (titre, texte…), son icône, et « Retirer cet élément ». -->
  <BaseModal
    :is-open="true"
    :title="title"
    see-through
    :show-close-button="false"
    show-close-icon
    @close="cancel"
  >
    <div class="max-w-2xl mx-auto space-y-6">
      <!-- [EL-SITE-TEXT-TABS] — Onglets Français / Anglais : texte simple,
           l'onglet ouvert est souligné, un trait gris court dessous. Un
           point rouge sur « Anglais » quand le français a changé et pas
           l'anglais. -->
      <div
        role="tablist"
        :aria-label="t('site_texts.languages')"
        class="flex gap-6 border-b border-gray-200"
      >
        <Button
          v-for="tab in SITE_TEXT_LOCALES"
          :id="`site-text-tab-${tab}`"
          :key="tab"
          type="button"
          role="tab"
          variant="ghost"
          :aria-selected="activeTab === tab"
          :aria-controls="`site-text-panel-${tab}`"
          class="!rounded-none !border-0 !border-b-2 !px-0 !pt-0 !pb-3
            -mb-px hover:!bg-transparent"
          :class="
            activeTab === tab
              ? '!border-dark !text-dark'
              : '!border-transparent !text-gray-500 hover:!text-dark'
          "
          @click="selectTab(tab)"
        >
          {{ t(`site_texts.label_${tab}`) }}
          <span
            v-if="tab === 'en' && anyNeedsEnglishCheck"
            class="inline-block align-middle ml-1 w-2 h-2 rounded-full
              bg-red-500"
          />
        </Button>
      </div>

      <!-- [EL-SITE-TEXT-SEO] — Grand titre : rappel du mot-clé à garder,
           dans la langue de l'onglet -->
      <InfoNote v-if="tag === 'H1'" variant="warning">
        {{ t("site_texts.seo_warning") }}
        <template v-for="key in keywordKeys" :key="key">
          {{
            t("site_texts.seo_keyword", {
              keyword: TITLE_KEYWORDS[key][activeTab],
            })
          }}
          <template v-if="activeTab === 'fr' && TITLE_KEYWORDS[key].volume">
            {{
              t("site_texts.seo_volume", {
                volume: TITLE_KEYWORDS[key].volume,
              })
            }}
          </template>
        </template>
      </InfoNote>

      <!-- [EL-SITE-TEXT-ICON] — Icône d'un élément de liste
           Repliée : l'icône actuelle et « Changer l'icône ». Le choix
           (rangé par thème : fleurs, fête, lieux…) s'ouvre au clic et se
           referme dès qu'une icône est choisie. -->
      <div v-if="item?.icons" class="space-y-4">
        <p
          class="text-xs font-semibold uppercase tracking-[0.2em]
            text-gray-500"
        >
          {{ t("site_texts.icon") }}
        </p>
        <div class="flex items-center gap-2">
          <span
            class="w-12 h-12 flex items-center justify-center border-2
              border-dark"
          >
            <IconPhosphor :name="icon" size="md" class="text-dark" />
          </span>
          <Button
            type="button"
            variant="ghost"
            :aria-expanded="showIcons"
            aria-controls="site-text-icons"
            @click="showIcons = !showIcons"
          >
            {{
              showIcons ? t("site_texts.icon_close") : t("site_texts.icon_change")
            }}
          </Button>
        </div>

        <div v-if="showIcons" id="site-text-icons" class="space-y-4">
          <div v-for="group in LIST_ICON_GROUPS" :key="group.key">
            <p class="mb-1 text-sm text-gray-600">
              {{ t(`site_texts.icon_groups.${group.key}`) }}
            </p>
            <div class="flex flex-wrap gap-1">
              <Button
                v-for="name in group.icons"
                :key="name"
                type="button"
                variant="ghost"
                :aria-label="name"
                :aria-pressed="icon === name"
                class="!rounded-none !border-2 !p-2 hover:!bg-gray-100"
                :class="icon === name ? '!border-dark' : '!border-transparent'"
                @click="chooseIcon(name)"
              >
                <IconPhosphor :name="name" size="md" class="text-dark" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <!-- [EL-SITE-TEXT-PANEL] — Champs de l'onglet ouvert. Comme la note
           de la fiche devis : pas de cadre, le texte en grand. -->
      <div
        :id="`site-text-panel-${activeTab}`"
        ref="panel"
        role="tabpanel"
        :aria-labelledby="`site-text-tab-${activeTab}`"
        class="space-y-6"
      >
        <p
          v-if="activeTab === 'en' && anyNeedsEnglishCheck"
          class="text-sm font-semibold text-red-600"
        >
          {{ t("site_texts.en_check") }}
        </p>

        <!-- Un bloc par texte (un grand titre peut en avoir 2, ex.
             « Design floral mariage » + « Provence · Paris ») -->
        <div v-for="(key, index) in keys" :key="key">
          <p
            v-if="keys.length > 1"
            class="mb-2 text-xs font-semibold uppercase tracking-[0.2em]
              text-gray-500"
          >
            {{ partName(index) }}
          </p>
          <textarea
            v-model="drafts[key][activeTab]"
            :data-autofocus="index === 0 ? '' : undefined"
            :placeholder="t('site_texts.placeholder')"
            :aria-label="partLabel(index)"
            class="w-full p-0 border-0 bg-transparent [field-sizing:content]
              focus:outline-none resize-none text-lg leading-relaxed
              text-dark placeholder:text-gray-400"
            :class="keys.length > 1 ? 'min-h-[20vh]' : 'min-h-[40vh]'"
          />
          <Button
            v-if="hasOriginal(key) && differsFromOriginal(key)"
            variant="ghost"
            type="button"
            class="mt-2 -ml-4"
            @click="restoreOriginal(key)"
          >
            {{ t("site_texts.reset") }}
          </Button>
        </div>

        <p v-if="activeTab === 'en'" class="text-xs text-gray-600">
          {{ t("site_texts.ja_note") }}
        </p>

        <!-- [EL-SITE-TEXT-REMOVE] — Retirer un élément de liste (il en
             reste toujours au moins 1) -->
        <Button
          v-if="item?.canRemove"
          variant="ghost"
          type="button"
          icon="Trash2"
          class="-ml-4 !text-red-600"
          @click="emit('remove')"
        >
          {{ t("site_texts.remove_item") }}
        </Button>
      </div>

      <p v-if="error" class="font-semibold text-sm text-red-600" role="alert">
        {{ error }}
      </p>

      <!-- [EL-SITE-TEXT-ACTIONS] — Appliquer / Annuler. Appliquer garde le
           changement sans le publier : la publication se fait en une fois,
           avec « Terminer » dans la bande du bas. -->
      <div
        class="pt-4 border-t border-gray-200 flex flex-wrap justify-center
          gap-3"
      >
        <Button variant="primary" type="button" @click="apply">
          {{ t("site_texts.save") }}
        </Button>
        <Button type="button" @click="cancel">
          {{ t("common.cancel") }}
        </Button>
      </div>
    </div>
  </BaseModal>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import {
  SITE_TEXT_LOCALES,
  TITLE_KEYWORDS,
  cleanSiteText,
  type SiteTextDraft,
  type SiteTextLocale,
  type SiteTextOverrides,
} from "~/utils/site-texts";
import {
  LIST_ICONS,
  LIST_ICON_GROUPS,
  type SiteTextListField,
} from "~/utils/site-text-lists";
import { useSiteTextOverrides } from "~/composables/useSiteTexts";

const props = defineProps<{
  keys: string[];
  /** Balise du texte cliqué (H1, H2, P…) */
  tag: string;
  originals: SiteTextOverrides;
  /** Textes affichés : publiés + changements pas encore publiés */
  current: SiteTextOverrides;
  /** Élément de liste : ses parties (dans l'ordre des clés), son icône */
  item?: {
    fields: SiteTextListField[];
    icons: boolean;
    icon?: string;
    isNew: boolean;
    canRemove: boolean;
  };
}>();

const emit = defineEmits<{
  close: [];
  applied: [drafts: Record<string, SiteTextDraft>, icon?: string];
  remove: [];
}>();

const { t } = useI18n();
const overrides = useSiteTextOverrides();

const title = computed(() => {
  if (props.item?.isNew) return t("site_texts.title_new_item");
  if (props.item) return t("site_texts.title_item");
  if (props.tag === "H1") return t("site_texts.title_h1");
  if (/^H[2-6]$/.test(props.tag)) return t("site_texts.title_heading");
  return t("site_texts.title_text");
});

const keywordKeys = computed(() =>
  props.keys.filter((key) => TITLE_KEYWORDS[key]),
);

const currentText = (key: string): SiteTextDraft => ({
  fr: props.current.fr[key] ?? props.originals.fr[key] ?? "",
  en: props.current.en[key] ?? props.originals.en[key] ?? "",
});

const initial: Record<string, SiteTextDraft> = Object.fromEntries(
  props.keys.map((key) => [key, currentText(key)]),
);
const drafts = reactive<Record<string, SiteTextDraft>>(
  structuredClone(initial),
);

const error = ref("");

// --- Onglets -----------------------------------------------------------

const activeTab = ref<SiteTextLocale>("fr");
const panel = ref<HTMLElement | null>(null);

const selectTab = async (tab: SiteTextLocale) => {
  activeTab.value = tab;
  await nextTick();
  panel.value?.querySelector("textarea")?.focus();
};

/** Nom d'une partie : « Titre », « Réponse »… ou « Partie 1 » */
const partName = (index: number) => {
  const field = props.item?.fields[index];
  return field
    ? t(`site_texts.field_${field}`)
    : t("site_texts.part", { n: index + 1 });
};

const partLabel = (index: number) =>
  props.keys.length > 1
    ? `${t(`site_texts.label_${activeTab.value}`)} · ${partName(index)}`
    : t(`site_texts.label_${activeTab.value}`);

// Icône choisie (éléments de liste avec icône)
const icon = ref(props.item?.icon ?? LIST_ICONS[0]);

// Le choix des icônes s'ouvre seulement à la demande
const showIcons = ref(false);
const chooseIcon = (name: string) => {
  icon.value = name;
  showIcons.value = false;
};

// Un élément ajouté n'a pas de texte d'origine
const hasOriginal = (key: string) => Object.hasOwn(props.originals.fr, key);

// Le français a changé, pas l'anglais : à vérifier
const anyNeedsEnglishCheck = computed(() =>
  props.keys.some(
    (key) =>
      drafts[key].fr !== initial[key].fr && drafts[key].en === initial[key].en,
  ),
);

const differsFromOriginal = (key: string) =>
  SITE_TEXT_LOCALES.some(
    (locale) => drafts[key][locale] !== props.originals[locale][key],
  );

const restoreOriginal = (key: string) => {
  drafts[key].fr = props.originals.fr[key] ?? "";
  drafts[key].en = props.originals.en[key] ?? "";
};

/** Textes affichés + saisie en cours ; l'original n'est pas répété. */
const withDrafts = (): SiteTextOverrides => {
  const next = JSON.parse(JSON.stringify(props.current));
  for (const key of props.keys) {
    for (const locale of SITE_TEXT_LOCALES) {
      const text = drafts[key][locale];
      if (text === props.originals[locale][key]) delete next[locale][key];
      else next[locale][key] = text;
    }
  }
  return next;
};

// Aperçu en direct : la page affiche la saisie pendant la frappe
watch(drafts, () => (overrides.value = withDrafts()), { deep: true });

const cancel = () => {
  overrides.value = JSON.parse(JSON.stringify(props.current));
  emit("close");
};

const apply = async () => {
  error.value = "";
  const cleaned: Record<string, SiteTextDraft> = {};
  for (const locale of SITE_TEXT_LOCALES) {
    for (const key of props.keys) {
      const result = cleanSiteText(drafts[key][locale]);
      // Un champ vide ou refusé : on ouvre son onglet pour le montrer
      if (!result.ok || !result.text) {
        error.value = t(
          result.ok ? "site_texts.error_empty" : "site_texts.error_invalid",
        );
        await selectTab(locale);
        return;
      }
      cleaned[key] = { ...cleaned[key], [locale]: result.text } as SiteTextDraft;
    }
  }
  emit("applied", cleaned, props.item?.icons ? icon.value : undefined);
};
</script>
