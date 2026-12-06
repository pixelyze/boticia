<template>
  <!-- [COMP-SITE-TEXT-EDITOR] — Mode modification des textes du site
       Repère les textes modifiables de la page (trait pointillé et crayon
       au survol), ouvre la fenêtre de modification au clic. Les liens et
       les boutons restent normaux : on ne les modifie pas. -->
  <div>
    <!-- [EL-SITE-TEXT-FRAME] — Bordure autour de l'écran, couleur d'accent
         du thème : on voit tout de suite que le mode modification est
         ouvert -->
    <div
      aria-hidden="true"
      class="fixed inset-0 z-[85] pointer-events-none border-8 border-accent"
    />

    <!-- [EL-SITE-TEXT-PENCIL] — Crayon au survol d'un texte modifiable -->
    <div
      v-if="hoverRect && !selection"
      class="fixed z-[80] pointer-events-none w-7 h-7 rounded-full bg-dark flex items-center justify-center"
      :style="{
        top: `${Math.max(hoverRect.top - 14, 4)}px`,
        left: `${Math.min(hoverRect.right - 14, viewportWidth - 32)}px`,
      }"
    >
      <IconLucid name="Pencil" size="xs" class="text-cream" />
    </div>

    <!-- [EL-SITE-TEXT-BAR] — Bas de la bordure, un peu plus large : mode
         en cours, changements pas encore publiés, Terminer. Même couleur
         que la bordure. -->
    <div
      v-if="!selection && !finishing"
      data-site-text-ui
      class="fixed inset-x-0 bottom-0 z-[90] flex flex-wrap items-center
        justify-center gap-x-4 gap-y-1 bg-accent text-white px-4 py-1.5
        text-sm"
    >
      <p class="text-center">
        <span class="font-semibold">
          {{ t("site_texts.mode") }} · {{ LOCALE_NAMES[locale] ?? locale }}
        </span>
        <span v-if="pendingCount" class="font-semibold">
          · {{ t("site_texts.pending", { n: pendingCount }, pendingCount) }}
        </span>
        <!-- Sur mobile, l'aide est cachée pour garder une ligne fine ; le
             message « Enregistré » reste visible -->
        <span v-if="notice" class="block sm:inline sm:ml-2">{{ notice }}</span>
        <span v-else class="hidden sm:inline sm:ml-2">
          {{ t("site_texts.hint") }}
        </span>
      </p>
      <Button
        type="button"
        variant="ghost"
        class="!px-3 !py-0.5 !text-white !border-white/60
          hover:!bg-white/10 text-sm"
        @click="onFinishClick"
      >
        {{ t("site_texts.finish") }}
      </Button>
    </div>

    <SiteTextModal
      v-if="selection && originals"
      :keys="selection.keys"
      :tag="selection.tag"
      :originals="originals"
      :current="current"
      :item="selectedItem"
      @close="closeModal"
      @applied="onApplied"
      @remove="removeItem"
    />

    <SiteTextFinishModal
      v-if="finishing"
      :changes="changes"
      :publishing="publishing"
      :error="publishError"
      :done="published"
      @publish="publish"
      @discard="discard"
      @close="finishing = false"
      @done="leave"
    />
  </div>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import {
  SITE_TEXT_LOCALES,
  addPending,
  emptyOverrides,
  readTextMarkers,
  withPending,
  type SiteTextDraft,
  type SiteTextOverrides,
  type SiteTextPending,
} from "~/utils/site-texts";
import {
  SITE_TEXT_LISTS,
  addedItemKey,
  currentListItems,
  cleanListItems,
  listItemKey,
  nextAddedId,
  parseAddedItemKey,
  sameListItems,
  type SiteTextListItem,
  type SiteTextLists,
} from "~/utils/site-text-lists";
import {
  useSiteTextListAddRequest,
  useSiteTextLists,
  useSiteTextMarkers,
  useSiteTextOverrides,
} from "~/composables/useSiteTexts";

const LOCALE_NAMES: Record<string, string> = {
  fr: "Français",
  en: "English",
  ja: "日本語",
};

// Jamais modifiés ici : liens, boutons, menus, en-tête, pied de page,
// formulaires. Les questions de la FAQ (boutons qui ouvrent une réponse,
// aria-expanded) restent modifiables : ce sont des textes de contenu.
const EXCLUDED =
  "a, button:not([aria-expanded]), nav, header, footer, form, label";

const SELECTED = "data-site-text-selected";

const { t, locale } = useI18n();
const { finish } = useTextEditMode();
const { adminFetch } = useAdminFetch();
const overrides = useSiteTextOverrides();
const listsState = useSiteTextLists();
const addRequest = useSiteTextListAddRequest();

const originals = ref<SiteTextOverrides | null>(null);
// Textes et listes publiés (visibles par tous)
const saved = ref<SiteTextOverrides>(emptyOverrides());
const savedLists = ref<SiteTextLists>({});
const notice = ref("");

/** Élément de liste ouvert dans la fenêtre */
type SelectedListItem = { listId: string; itemId: string; isNew: boolean };
const selection = ref<{
  keys: string[];
  tag: string;
  item?: SelectedListItem;
} | null>(null);
let selectedElement: Element | null = null;

// --- Repérage des textes modifiables -----------------------------------

// Chaque texte modifiable affiché porte une marque invisible : son
// numéro dans `keys` (voir plugins/site-texts.ts)
let keys: string[] = [];
const markers = useSiteTextMarkers();

// Les éléments ajoutés aux listes ont aussi leurs marques
const registerKeys = () => {
  if (!originals.value) return;
  if (!keys.length) keys = Object.keys(originals.value.fr);
  const known = new Set(keys);
  for (const [listId, items] of Object.entries(currentLists.value)) {
    for (const item of items) {
      for (const field of SITE_TEXT_LISTS[listId].fields) {
        const key = listItemKey(listId, item.id, field);
        if (!known.has(key)) {
          keys.push(key);
          known.add(key);
        }
      }
    }
  }
  markers.value = Object.fromEntries(keys.map((key, index) => [key, index]));
};

const scan = () => {
  const root = document.getElementById("main-content");
  if (!root || !keys.length) return;

  // Un élément peut porter 2 textes (grand titre de l'accueil)
  const marks = new Map<Element, string[]>();
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const element = node.parentElement;
    if (!element || element.closest(EXCLUDED)) continue;
    for (const index of readTextMarkers(node.textContent ?? "")) {
      const key = keys[index];
      if (!key) continue;
      const list = marks.get(element) ?? [];
      if (!list.includes(key)) list.push(key);
      marks.set(element, list);
    }
  }

  root
    .querySelectorAll("[data-site-text]")
    .forEach((element) => element.removeAttribute("data-site-text"));
  for (const [element, list] of marks) {
    element.setAttribute("data-site-text", list.join(" "));
  }
  markListItems(root, marks);
};

/**
 * Élément de liste : un seul cadre autour de tout l'élément (icône, titre,
 * texte), comme la fenêtre qui s'ouvre avec toutes ses parties. Le cadre
 * est le plus grand bloc qui contient ses textes et aucun autre texte
 * modifiable (ni le bouton « Ajouter un élément »).
 */
const markListItems = (root: Element, marks: Map<Element, string[]>) => {
  root
    .querySelectorAll("[data-site-text-item]")
    .forEach((element) => element.removeAttribute("data-site-text-item"));

  for (const listId of Object.keys(SITE_TEXT_LISTS)) {
    for (const item of currentListItems(currentLists.value, listId)) {
      const itemKeySet = new Set(itemKeys(listId, item.id));
      const elements = [...marks]
        .filter(([, list]) => list.some((key) => itemKeySet.has(key)))
        .map(([element]) => element);
      if (!elements.length) continue;

      // Plus petit bloc commun à ses textes…
      let container: Element = elements[0];
      while (!elements.every((element) => container.contains(element))) {
        if (!container.parentElement) break;
        container = container.parentElement;
      }
      // … agrandi tant qu'il ne contient rien d'autre à modifier
      for (
        let parent = container.parentElement;
        parent && parent !== root;
        parent = parent.parentElement
      ) {
        const other = [
          ...parent.querySelectorAll("[data-site-text], [data-site-text-ui]"),
        ].some((element) => !elements.includes(element));
        if (other) break;
        container = parent;
      }
      container.setAttribute("data-site-text-item", [...itemKeySet].join(" "));
    }
  }
};

/** Texte ou élément de liste sous le pointeur (les liens restent des liens) */
const editableAt = (target: Element): Element | null =>
  (target.closest(EXCLUDED)
    ? null
    : target.closest("[data-site-text-item]")) ??
  target.closest("[data-site-text]");

let scanTimer: ReturnType<typeof setTimeout> | undefined;
const scanSoon = () => {
  clearTimeout(scanTimer);
  scanTimer = setTimeout(scan, 200);
};

// La page change (navigation, aperçu en direct) : on repère à nouveau
const observer = new MutationObserver(scanSoon);
watch(locale, scanSoon);

// --- Crayon au survol --------------------------------------------------

const hoverElement = ref<Element | null>(null);
const hoverRect = ref<DOMRect | null>(null);
const viewportWidth = ref(0);

const updateHover = () => {
  hoverRect.value = hoverElement.value?.isConnected
    ? hoverElement.value.getBoundingClientRect()
    : null;
  viewportWidth.value = window.innerWidth;
};

const onPointerOver = (event: PointerEvent) => {
  const target = event.target as Element | null;
  hoverElement.value =
    target?.closest && !target.closest("[data-site-text-toggle]")
      ? editableAt(target)
      : null;
  updateHover();
};

// --- Ouverture de la fenêtre -------------------------------------------

const onClick = (event: MouseEvent) => {
  const target = event.target as Element | null;
  if (!target?.closest || selection.value) return;
  if (target.closest("[data-site-text-ui], [role=dialog]")) return;
  // « + » d'une FAQ : déplie la réponse, comme pour un visiteur
  if (target.closest("[data-site-text-toggle]")) return;
  const element = editableAt(target);
  if (!element) return;

  event.preventDefault();
  event.stopPropagation();

  // Le texte reste visible en haut de l'écran, au-dessus de la fenêtre
  const top = element.getBoundingClientRect().top + window.scrollY - 120;
  window.scrollTo({ top: Math.max(top, 0), behavior: "smooth" });

  selectedElement = element;
  element.setAttribute(SELECTED, "");
  const clicked = (
    element.getAttribute("data-site-text-item") ??
    element.getAttribute("data-site-text") ??
    ""
  ).split(" ");
  const item = findListItem(clicked);
  selection.value = item
    ? {
        keys: itemKeys(item.listId, item.itemId),
        tag: element.tagName,
        item: { ...item, isNew: false },
      }
    : { keys: clicked, tag: element.tagName };
};

// --- Éléments de liste -------------------------------------------------

const itemKeys = (listId: string, itemId: string) =>
  SITE_TEXT_LISTS[listId].fields.map((field) =>
    listItemKey(listId, itemId, field),
  );

/** Élément de liste d'un texte cliqué : toutes ses parties s'ouvrent. */
const findListItem = (clicked: string[]) => {
  for (const listId of Object.keys(SITE_TEXT_LISTS)) {
    for (const item of currentListItems(currentLists.value, listId)) {
      if (itemKeys(listId, item.id).some((key) => clicked.includes(key))) {
        return { listId, itemId: item.id };
      }
    }
  }
  return null;
};

const selectedItem = computed(() => {
  const item = selection.value?.item;
  if (!item) return undefined;
  const list = SITE_TEXT_LISTS[item.listId];
  const items = currentListItems(currentLists.value, item.listId);
  return {
    fields: list.fields,
    icons: list.icons,
    icon: items.find((entry) => entry.id === item.itemId)?.icon,
    isNew: item.isNew,
    canRemove: !item.isNew && items.length > 1,
  };
});

// « Ajouter un élément » sous une liste : fenêtre d'un nouvel élément
watch(addRequest, (listId) => {
  if (!listId || !originals.value || selection.value) return;
  addRequest.value = null;
  const itemId = nextAddedId([
    ...currentListItems(currentLists.value, listId),
    ...currentListItems(savedLists.value, listId),
  ]);
  selection.value = {
    keys: SITE_TEXT_LISTS[listId].fields.map((field) =>
      addedItemKey(listId, itemId, field),
    ),
    tag: "LI",
    item: { listId, itemId, isNew: true },
  };
});

const closeModal = () => {
  selectedElement?.removeAttribute(SELECTED);
  selectedElement = null;
  selection.value = null;
};

let noticeTimer: ReturnType<typeof setTimeout> | undefined;
const showNotice = (text: string) => {
  notice.value = text;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => (notice.value = ""), 6000);
};

// --- Changements pas encore publiés ------------------------------------

// Gardés dans le navigateur : rien n'est perdu si la page se recharge
const PENDING_STORAGE_KEY = "boticia-textes-en-attente";

const pending = ref<SiteTextPending>({});
// Listes changées (éléments ajoutés, retirés, icônes)
const pendingLists = ref<SiteTextLists>({});

/** Textes affichés : publiés + changements en attente. */
const current = computed(() =>
  originals.value
    ? withPending(saved.value, pending.value, originals.value)
    : saved.value,
);
/** Listes affichées : publiées + changements en attente. */
const currentLists = computed<SiteTextLists>(() => ({
  ...savedLists.value,
  ...pendingLists.value,
}));
// Copie simple : les listes contiennent des objets réactifs de Vue, que
// structuredClone refuse
const copy = <T,>(value: T): T => JSON.parse(JSON.stringify(value));

const showCurrent = () => {
  overrides.value = copy(current.value);
  listsState.value = copy(currentLists.value);
  registerKeys();
};

// Changements et sauvegarde changent ensemble : « Tout annuler » ferme le
// mode tout de suite, sans attendre
const setPending = (
  next: SiteTextPending,
  nextLists: SiteTextLists = pendingLists.value,
) => {
  pending.value = next;
  pendingLists.value = nextLists;
  if (Object.keys(next).length || Object.keys(nextLists).length) {
    localStorage.setItem(
      PENDING_STORAGE_KEY,
      JSON.stringify({ texts: next, lists: nextLists }),
    );
  } else {
    localStorage.removeItem(PENDING_STORAGE_KEY);
  }
};

/** Liste publiée (ou d'origine) : sert à savoir si elle a changé. */
const publishedList = (listId: string) =>
  currentListItems(savedLists.value, listId);

const withListChange = (listId: string, items: SiteTextListItem[]) => {
  const { [listId]: _, ...rest } = pendingLists.value;
  return sameListItems(items, publishedList(listId))
    ? rest
    : { ...rest, [listId]: items };
};

const isDraft = (value: unknown): value is SiteTextDraft =>
  !!value &&
  typeof value === "object" &&
  SITE_TEXT_LOCALES.every(
    (locale) => typeof (value as Record<string, unknown>)[locale] === "string",
  );

const loadPending = () => {
  if (!originals.value) return;
  let stored: { texts?: unknown; lists?: unknown } = {};
  try {
    stored = JSON.parse(localStorage.getItem(PENDING_STORAGE_KEY) ?? "{}");
  } catch {
    stored = {};
  }
  let next: SiteTextPending = {};
  const texts = (stored?.texts ?? {}) as Record<string, unknown>;
  for (const [key, draft] of Object.entries(texts)) {
    const known =
      Object.hasOwn(originals.value.fr, key) || parseAddedItemKey(key);
    if (!known || !isDraft(draft)) continue;
    next = addPending(next, key, draft, saved.value, originals.value);
  }
  let nextLists: SiteTextLists = {};
  const lists = (stored?.lists ?? {}) as Record<string, unknown>;
  for (const [listId, items] of Object.entries(lists)) {
    const cleaned = cleanListItems(listId, items);
    if (cleaned && !sameListItems(cleaned, publishedList(listId))) {
      nextLists = { ...nextLists, [listId]: cleaned };
    }
  }
  setPending(next, nextLists);
};

const onApplied = (drafts: Record<string, SiteTextDraft>, icon?: string) => {
  if (!originals.value) return;
  let next = pending.value;
  for (const [key, draft] of Object.entries(drafts)) {
    next = addPending(next, key, draft, saved.value, originals.value);
  }

  // Élément de liste : nouvel élément à la fin, ou icône changée
  let nextLists = pendingLists.value;
  const item = selection.value?.item;
  if (item) {
    const items = currentListItems(currentLists.value, item.listId);
    const changed = item.isNew
      ? [...items, icon ? { id: item.itemId, icon } : { id: item.itemId }]
      : items.map((entry) =>
          entry.id === item.itemId && icon ? { ...entry, icon } : entry,
        );
    nextLists = withListChange(item.listId, changed);
  }

  setPending(next, nextLists);
  showCurrent();
  closeModal();
  showNotice(t("site_texts.saved"));
};

/** Retire l'élément ouvert de sa liste (en attente, comme le reste). */
const removeItem = () => {
  const item = selection.value?.item;
  if (!item) return;
  const items = currentListItems(currentLists.value, item.listId).filter(
    (entry) => entry.id !== item.itemId,
  );
  // Ses textes en attente ne servent plus
  const removed = new Set(itemKeys(item.listId, item.itemId));
  const next = Object.fromEntries(
    Object.entries(pending.value).filter(([key]) => !removed.has(key)),
  );
  setPending(next, withListChange(item.listId, items));
  showCurrent();
  closeModal();
  showNotice(t("site_texts.removed"));
};

// Fermer l'onglet avec des changements en attente : le navigateur demande
const onBeforeUnload = (event: BeforeUnloadEvent) => {
  if (!pendingCount.value) return;
  event.preventDefault();
  event.returnValue = "";
};

// --- Terminer : publier ou tout annuler --------------------------------

const finishing = ref(false);
const publishing = ref(false);
const publishError = ref("");
const published = ref(false);

/**
 * Changements en attente, dans la langue de la page (anglais pour le
 * japonais). Un élément ajouté compte dans sa liste, pas texte par texte.
 */
const changes = computed(() => [
  ...Object.entries(pending.value)
    .filter(([key]) => {
      const added = parseAddedItemKey(key);
      return !added || !Object.hasOwn(pendingLists.value, added.listId);
    })
    .map(([key, draft]) => ({
      key,
      text: locale.value === "fr" ? draft.fr : draft.en,
    })),
  ...Object.keys(pendingLists.value).map((listId) => ({
    key: `list:${listId}`,
    text: t("site_texts.list_changed", {
      list: t(SITE_TEXT_LISTS[listId].labelKey).replace(/[\u2061-\u2064]/g, ""),
    }),
  })),
]);
const pendingCount = computed(() => changes.value.length);

const onFinishClick = () => {
  // Rien à publier : on quitte simplement le mode
  if (!pendingCount.value) return finish();
  publishError.value = "";
  published.value = false;
  finishing.value = true;
};

type SavedChange = {
  key: string;
  values: Record<"fr" | "en", string | null>;
};

const publish = async () => {
  publishing.value = true;
  publishError.value = "";
  try {
    // Un texte à la fois : si l'envoi s'arrête, ceux qui restent
    // attendent toujours et peuvent être publiés à nouveau
    for (const [key, draft] of Object.entries(pending.value)) {
      const change = await adminFetch<SavedChange>("/api/admin/site-texts", {
        method: "PUT",
        body: { key, fr: draft.fr, en: draft.en },
      });
      const next = copy(saved.value);
      for (const locale of SITE_TEXT_LOCALES) {
        const value = change.values[locale];
        if (value === null) delete next[locale][key];
        else next[locale][key] = value;
      }
      saved.value = next;
      const { [key]: _, ...rest } = pending.value;
      setPending(rest);
    }
    // Puis les listes : leurs nouveaux éléments ont déjà leurs textes
    for (const [listId, items] of Object.entries(pendingLists.value)) {
      const change = await adminFetch<{
        listId: string;
        items: SiteTextListItem[] | null;
      }>("/api/admin/site-text-lists", {
        method: "PUT",
        body: { listId, items },
      });
      const { [listId]: _, ...restSaved } = savedLists.value;
      savedLists.value = change.items
        ? { ...restSaved, [listId]: change.items }
        : restSaved;
      const { [listId]: __, ...restPending } = pendingLists.value;
      setPending(pending.value, restPending);
    }
    showCurrent();
    published.value = true;
  } catch (err) {
    console.error("Error publishing site texts:", err);
    publishError.value = t("site_texts.error_save");
  } finally {
    publishing.value = false;
  }
};

const discard = () => {
  setPending({}, {});
  showCurrent();
  leave();
};

const leave = () => {
  finishing.value = false;
  finish();
};

// --- Mise en place -----------------------------------------------------

onMounted(async () => {
  document.addEventListener("click", onClick, true);
  document.addEventListener("pointerover", onPointerOver);
  window.addEventListener("scroll", updateHover, { passive: true });
  window.addEventListener("beforeunload", onBeforeUnload);

  try {
    // Textes à jour, sans attendre le cache des pages (10 minutes)
    const data = await adminFetch<{
      overrides: SiteTextOverrides;
      originals: SiteTextOverrides;
      lists: SiteTextLists;
    }>("/api/admin/site-texts");
    originals.value = data.originals;
    saved.value = data.overrides;
    savedLists.value = data.lists ?? {};
    loadPending();
    showCurrent();
  } catch (err) {
    console.error("Error loading site texts:", err);
    notice.value = t("site_texts.error_load");
    return;
  }

  await nextTick();
  scan();
  const root = document.getElementById("main-content");
  if (root) {
    observer.observe(root, {
      childList: true,
      subtree: true,
      characterData: true,
    });
  }
});

onBeforeUnmount(() => {
  document.removeEventListener("click", onClick, true);
  document.removeEventListener("pointerover", onPointerOver);
  window.removeEventListener("scroll", updateHover);
  window.removeEventListener("beforeunload", onBeforeUnload);
  observer.disconnect();
  markers.value = null;
  // Hors du mode, la page montre seulement les textes publiés ; les
  // changements en attente restent gardés pour la prochaine fois
  if (originals.value) {
    overrides.value = copy(saved.value);
    listsState.value = copy(savedLists.value);
  }
  clearTimeout(scanTimer);
  clearTimeout(noticeTimer);
  closeModal();
  document
    .querySelectorAll("[data-site-text]")
    .forEach((element) => element.removeAttribute("data-site-text"));
  document
    .querySelectorAll("[data-site-text-item]")
    .forEach((element) => element.removeAttribute("data-site-text-item"));
});
</script>

<style>
/* Textes modifiables : main au survol, trait pointillé autour, de la
   couleur de la bordure (accent du thème). Un élément de liste a un seul
   cadre, autour de tout l'élément : pas de cadre sur ses textes. */
[data-site-text],
[data-site-text-item] {
  @apply cursor-pointer;
}
[data-site-text]:hover,
[data-site-text-item]:hover,
[data-site-text-selected] {
  @apply outline-dashed outline-[3px] outline-offset-4 outline-accent;
}
[data-site-text-item] [data-site-text]:hover,
[data-site-text-item]:has([data-site-text-toggle]:hover) {
  @apply outline-none;
}
</style>
