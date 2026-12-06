<template>
  <!-- [COMP-QUOTE-BUDGET-FILTER] — Filtre « Budget » de Mes devis
       Un bouton : « Budget », ou « Budget : Gros » avec le rond de couleur
       quand un budget est choisi. Il ouvre un petit menu sous lui :
       Tous, Gros, Moyen, Petit, avec la fourchette de prix et le nombre de
       demandes. Le menu se ferme au choix, avec Échap, Tab ou un clic à
       côté. Flèches haut / bas pour passer d'un choix à l'autre. -->
  <div ref="root" class="relative" @keydown="onKeydown">
    <Button
      ref="trigger"
      type="button"
      aria-haspopup="menu"
      :aria-expanded="String(open)"
      :aria-controls="menuId"
      class="!gap-2 !px-4 !py-1.5 text-sm !font-medium"
      :class="
        modelValue
          ? '!bg-dark !text-cream !border-dark'
          : '!bg-cream !text-dark/60 !border-dark/10 hover:!border-dark/30'
      "
      @click="toggle"
    >
      <span class="flex items-center gap-2">
        <span
          v-if="modelValue"
          class="w-3.5 h-3.5 rounded-full bg-white shrink-0"
          :class="QUOTE_BUDGET_SWATCH[modelValue]"
          aria-hidden="true"
        />
        {{
          modelValue
            ? t("dashboard.quotes_filter_budget_selected", {
                name: labels[modelValue],
              })
            : t("dashboard.quotes_filter_budget")
        }}
        <IconLucid
          name="ChevronDown"
          size="xs"
          class="transition-transform duration-200 motion-reduce:transition-none"
          :class="open ? 'rotate-180' : ''"
        />
      </span>
    </Button>

    <Transition
      enter-active-class="transition duration-150 ease-out
        motion-reduce:transition-none"
      enter-from-class="opacity-0 scale-95 -translate-y-1"
      leave-active-class="transition duration-100 ease-in
        motion-reduce:transition-none"
      leave-to-class="opacity-0 scale-95 -translate-y-1"
    >
      <div
        v-if="open"
        :id="menuId"
        ref="menu"
        role="menu"
        :aria-label="t('dashboard.quotes_filter_budget_menu')"
        class="absolute top-full mt-2 z-30 w-72 max-w-[calc(100vw-2rem)]
          rounded-3xl bg-white border border-dark/10 shadow-xl
          shadow-dark/10 p-2"
        :class="alignRight ? 'origin-top-right' : 'origin-top-left'"
        :style="{ left: `${menuLeft}px` }"
      >
        <p
          class="px-3 pt-2 pb-2 text-xs font-semibold uppercase
            tracking-[0.2em] text-gray-500"
          aria-hidden="true"
        >
          {{ t("dashboard.quotes_filter_budget_menu") }}
        </p>

        <template v-for="option in options" :key="option.value || 'all'">
          <div
            v-if="option.value === 'high'"
            class="my-1 mx-3 border-t border-dark/10"
            role="separator"
          />
          <Button
            type="button"
            role="menuitemradio"
            :aria-checked="String(modelValue === option.value)"
            tabindex="-1"
            class="w-full !gap-3 !rounded-2xl !border-0 !px-3 !py-2.5
              text-left !font-normal !text-dark focus-visible:outline-none
              focus-visible:!bg-cream [&>span]:flex-1 [&>span]:min-w-0"
            :class="
              modelValue === option.value
                ? '!bg-cream'
                : '!bg-transparent hover:!bg-cream/60'
            "
            @click="choose(option.value)"
          >
            <span class="flex items-center gap-3">
              <span
                class="w-4 h-4 rounded-full bg-white shrink-0"
                :class="
                  option.value
                    ? QUOTE_BUDGET_SWATCH[option.value]
                    : 'border border-dashed border-dark/30'
                "
                aria-hidden="true"
              />
              <span class="flex-1 min-w-0">
                <span class="block text-sm font-medium leading-snug">
                  {{ option.label }}
                </span>
                <span
                  v-if="option.hint"
                  class="block text-xs text-gray-500 leading-snug"
                >
                  {{ option.hint }}
                </span>
              </span>
              <span
                class="text-xs tabular-nums text-gray-500"
                :aria-label="
                  t(
                    'dashboard.quotes_filter_budget_count',
                    { n: counts[option.value || 'all'] },
                    counts[option.value || 'all'],
                  )
                "
              >
                {{ counts[option.value || "all"] }}
              </span>
              <span class="w-4 shrink-0 flex justify-center">
                <IconLucid
                  v-if="modelValue === option.value"
                  name="Check"
                  size="xs"
                  class="text-dark"
                />
              </span>
            </span>
          </Button>
        </template>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import {
  QUOTE_BUDGET_SWATCH,
  type QuoteBudgetFilter,
  type QuoteBudgetGroup,
} from "~/utils/quoteBudget";

const props = defineProps<{
  modelValue: QuoteBudgetFilter;
  /** Nombre de demandes par groupe (avec le filtre de statut). */
  counts: Record<QuoteBudgetGroup | "all", number>;
}>();

const emit = defineEmits<{ "update:modelValue": [QuoteBudgetFilter] }>();

const { t } = useI18n();
const menuId = useId();

const root = ref<HTMLElement | null>(null);
const trigger = ref<{ $el: HTMLElement } | null>(null);
const menu = ref<HTMLElement | null>(null);
const open = ref(false);
// Le menu part du bord gauche du bouton. S'il dépasserait à droite de
// l'écran, il s'aligne sur le bord droit du bouton, puis reste toujours
// à 16 px des bords (téléphone : bouton au milieu de la ligne).
const alignRight = ref(false);
const menuLeft = ref(0);

const MENU_WIDTH = 288;
const EDGE = 16;

function placeMenu() {
  const rect = root.value?.getBoundingClientRect();
  if (!rect) return;
  const width = Math.min(MENU_WIDTH, window.innerWidth - EDGE * 2);
  let left = rect.left;
  alignRight.value = left + width > window.innerWidth - EDGE;
  if (alignRight.value) left = rect.right - width;
  left = Math.min(Math.max(left, EDGE), window.innerWidth - EDGE - width);
  menuLeft.value = left - rect.left;
}

const labels = computed<Record<QuoteBudgetGroup, string>>(() => ({
  high: t("dashboard.quotes_filter_budget_high"),
  mid: t("dashboard.quotes_filter_budget_mid"),
  low: t("dashboard.quotes_filter_budget_low"),
}));

const options = computed<
  { value: QuoteBudgetFilter; label: string; hint?: string }[]
>(() => [
  { value: "", label: t("dashboard.quotes_filter_budget_all") },
  {
    value: "high",
    label: labels.value.high,
    hint: t("quote_form.budget_lt_10000"),
  },
  {
    value: "mid",
    label: labels.value.mid,
    hint: t("quote_form.budget_lt_4000"),
  },
  {
    value: "low",
    label: labels.value.low,
    hint: t("dashboard.quotes_filter_budget_low_hint", {
      range: t("quote_form.budget_lt_2500"),
    }),
  },
]);

const items = () =>
  [...(menu.value?.querySelectorAll<HTMLElement>('[role="menuitemradio"]') ??
    [])];

const focusItem = (index: number) => {
  const list = items();
  if (!list.length) return;
  list[(index + list.length) % list.length].focus();
};

async function openMenu() {
  placeMenu();
  open.value = true;
  await nextTick();
  const checked = options.value.findIndex(
    (option) => option.value === props.modelValue,
  );
  focusItem(Math.max(checked, 0));
}

function close(focusTrigger = true) {
  if (!open.value) return;
  open.value = false;
  if (focusTrigger) trigger.value?.$el?.focus();
}

function toggle() {
  if (open.value) close();
  else openMenu();
}

function choose(value: QuoteBudgetFilter) {
  emit("update:modelValue", value);
  close();
}

function onKeydown(event: KeyboardEvent) {
  if (!open.value) {
    if (event.key === "ArrowDown" && event.target === trigger.value?.$el) {
      event.preventDefault();
      openMenu();
    }
    return;
  }
  const list = items();
  const current = list.indexOf(document.activeElement as HTMLElement);
  const moves: Record<string, () => void> = {
    ArrowDown: () => focusItem(current + 1),
    ArrowUp: () => focusItem(current - 1),
    Home: () => focusItem(0),
    End: () => focusItem(list.length - 1),
    Escape: () => close(),
  };
  if (event.key === "Tab") {
    close(false);
    return;
  }
  const move = moves[event.key];
  if (move) {
    event.preventDefault();
    move();
  }
}

// Clic à côté : le menu se ferme
function onPointerDown(event: PointerEvent) {
  if (open.value && !root.value?.contains(event.target as Node)) close(false);
}

onMounted(() => document.addEventListener("pointerdown", onPointerDown));
onBeforeUnmount(() =>
  document.removeEventListener("pointerdown", onPointerDown),
);
</script>
