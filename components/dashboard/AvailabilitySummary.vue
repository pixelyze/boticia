<template>
  <!-- [COMP-AVAILABILITY-SUMMARY] — Disponibilités « en mode simple »
       Lecture seule, sur l'accueil du tableau de bord : la semaine en
       quelques lignes et les 3 prochaines exceptions. On modifie sur la
       page Agenda (AvailabilityManager). -->
  <span class="block space-y-4">
    <span v-if="loading" class="block text-sm text-gray-500">
      {{ t("common.loading") }}
    </span>

    <template v-else>
      <!-- Semaine en quelques lignes : les jours qui se suivent avec
           les mêmes heures sont regroupés (« Du lundi au vendredi ·
           10:00 – 17:00 »). Pas un bloc par jour : trop chargé. -->
      <span v-if="rules.length" class="block space-y-1">
        <span
          v-for="line in weekLines"
          :key="line.days"
          class="block text-sm"
          :class="line.hours ? 'text-dark' : 'text-gray-600'"
        >
          <span class="font-semibold">{{ line.days }}</span>
          · {{ line.hours ?? t("dashboard.agenda_closed") }}
        </span>
      </span>

      <span v-if="!rules.length" class="block text-sm text-gray-600">
        {{ t("dashboard.agenda_no_slots") }}
      </span>

      <!-- Prochaines exceptions -->
      <span v-if="upcoming.length" class="block space-y-1">
        <span
          class="block text-xs font-semibold uppercase tracking-[0.2em]
            text-gray-500"
        >
          {{ t("dashboard.agenda_next_exceptions") }}
        </span>
        <span
          v-for="exception in upcoming"
          :key="exception.id"
          class="flex items-center gap-2 text-sm text-dark"
        >
          <span
            class="w-2 h-2 rounded-full shrink-0"
            :class="
              exception.exception_type === 'block' ? 'bg-red-500' : 'bg-green-500'
            "
          />
          <span class="font-medium">{{ date(exception.exception_date) }}</span>
          <span class="text-gray-600">
            {{
              exception.exception_type === "block"
                ? t("availability.blocked")
                : t("availability.added")
            }}<template v-if="exception.reason"> · {{ exception.reason }}</template>
          </span>
        </span>
      </span>
    </template>
  </span>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import type {
  AvailabilityExceptionRow,
  AvailabilityRuleRow,
} from "~/server/utils/supabase";

const { t, locale } = useI18n();
const { adminFetch } = useAdminFetch();

// Lundi (1) → dimanche (0), comme sur la page Agenda
const DAYS = [1, 2, 3, 4, 5, 6, 0];

const loading = ref(true);
const rules = ref<AvailabilityRuleRow[]>([]);
const exceptions = ref<AvailabilityExceptionRow[]>([]);

const rulesByDay = computed(
  () =>
    new Map(
      rules.value
        .filter((rule) => rule.is_active)
        .map((rule) => [rule.day_of_week, rule]),
    ),
);

// Les 3 prochaines, à partir d'aujourd'hui
const upcoming = computed(() => {
  const now = new Date();
  const today = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
  return exceptions.value
    .filter((exception) => exception.exception_date >= today)
    .slice(0, 3);
});

const time = (value: string) => value.slice(0, 5);

// Nom du jour dans la langue de la page (« lundi », « Monday », « 月曜日 »).
// 3 janvier 2021 = un dimanche : + n jours donne le jour n (0 = dimanche).
const dayName = (day: number) =>
  new Date(2021, 0, 3 + day).toLocaleDateString(locale.value, {
    weekday: "long",
  });
const capitalize = (text: string) =>
  text.charAt(0).toLocaleUpperCase(locale.value) + text.slice(1);

/**
 * Les jours qui se suivent avec les mêmes heures, en une ligne.
 * Ex. : « Du lundi au vendredi · 10:00 – 17:00 »,
 *       « Samedi et dimanche · Pas de rendez-vous ».
 */
const weekLines = computed(() => {
  const hoursOf = (day: number) => {
    const rule = rulesByDay.value.get(day);
    return rule ? `${time(rule.start_time)} – ${time(rule.end_time)}` : null;
  };
  const groups: { days: number[]; hours: string | null }[] = [];
  for (const day of DAYS) {
    const hours = hoursOf(day);
    const last = groups[groups.length - 1];
    if (last && last.hours === hours) last.days.push(day);
    else groups.push({ days: [day], hours });
  }
  return groups.map(({ days, hours }) => {
    const first = dayName(days[0]);
    const end = dayName(days[days.length - 1]);
    const label =
      days.length === 1
        ? first
        : days.length === 2
          ? t("dashboard.agenda_days_pair", { from: first, to: end })
          : t("dashboard.agenda_days_range", { from: first, to: end });
    return { days: capitalize(label), hours };
  });
});
const date = (value: string) =>
  new Date(`${value}T12:00:00`).toLocaleDateString(locale.value, {
    weekday: "short",
    day: "numeric",
    month: "short",
  });

onMounted(async () => {
  try {
    const [rulesRes, exceptionsRes] = await Promise.all([
      adminFetch<{ data: AvailabilityRuleRow[] }>("/api/admin/availability"),
      adminFetch<{ data: AvailabilityExceptionRow[] }>(
        "/api/admin/availability/exceptions",
      ),
    ]);
    rules.value = rulesRes.data ?? [];
    exceptions.value = exceptionsRes.data ?? [];
  } catch (err) {
    console.error("Error loading availability:", err);
  } finally {
    loading.value = false;
  }
});
</script>
