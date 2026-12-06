<template>
  <div class="flex-1 flex flex-col bg-white">
    <!-- Loading -->
    <div v-if="!user" class="py-12 md:py-16">
      <div class="px-4 md:px-10">
        <div class="animate-pulse">
          <div class="h-7 bg-gray-200 rounded w-48 mb-2"></div>
          <div class="h-4 bg-gray-100 rounded w-32 mb-8"></div>
          <div class="space-y-4">
            <div class="h-32 bg-gray-200 rounded-[2rem]"></div>
          </div>
        </div>
      </div>
    </div>

    <!-- Authenticated dashboard -->
    <template v-else>
      <section class="py-6 md:py-8">
        <div class="px-4 md:px-10">
          <!-- Welcome -->
          <div class="mb-6 md:mb-10 copilot-fade-in copilot-fade-in-1">
            <h1 class="text-2xl md:text-3xl font-bold">
              {{ greeting }}, {{ userDisplayName }}
            </h1>
            <p class="text-dark/40 mt-1">{{ motivationalQuote }}</p>
          </div>

          <!-- [EL-DASHBOARD-HOME-GRID] — Accueil, du plus utilisé au moins
               utilisé :
               1. « Mes devis » en grand à gauche ; « Textes du site » et
                  « Photos » à droite.
               2. L'agenda en mode simple, sur toute la largeur.
               3. Personnalisation | Avis.
               4. Le guide, avec une astuce au hasard. -->
          <div
            class="grid gap-4 md:gap-5 lg:grid-cols-3 copilot-fade-in
              copilot-fade-in-2"
          >
          <!-- Pipeline résumé : fond blanc et contour fin, comme les
               cartes à côté -->
          <div
            class="rounded-[2rem] bg-white border border-dark/10 p-5 md:p-10
              lg:col-span-2 lg:row-span-2"
          >
            <div class="flex items-center justify-between gap-3 mb-6">
              <h2 class="text-xl md:text-3xl font-bold min-w-0">
                {{ t("dashboard.pipeline_title") }}
              </h2>
              <button
                @click="navigateTo(localePath('/dashboard/quotes'))"
                class="shrink-0 whitespace-nowrap px-5 py-2.5 rounded-full bg-cream-dark text-sm font-semibold text-dark/60 hover:text-dark/80 transition-all"
              >
                {{ t("dashboard.quotes_see_all") }}
              </button>
            </div>

            <!-- Loading -->
            <div v-if="loadingQuotes" class="py-8 text-center">
              <IconLucid
                name="Loader2"
                size="lg"
                class="animate-spin mx-auto text-gray-300"
              />
            </div>

            <!-- Empty (no quotes at all) -->
            <div
              v-else-if="quotes.length === 0"
              class="py-8 text-center"
            >
              <IconLucid
                name="Inbox"
                size="lg"
                class="mx-auto text-gray-300 mb-4"
              />
              <p class="text-dark/40">
                {{ t("dashboard.pipeline_empty") }}
              </p>
            </div>

            <!-- Pipeline content -->
            <template v-else>
              <!-- [EL-DASHBOARD-STATUS-TILES] — Une grosse tuile de
                   couleur par statut : le nombre de demandes et le
                   statut. Un clic ouvre la liste filtrée sur ce statut.
                   Une tuile à 0 est grise. -->
              <div class="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3">
                <StatTile
                  v-for="s in pipelineStatuses"
                  :key="s.status"
                  :tone="s.status"
                  :count="statusCount(s.status)"
                  :label="t(s.labelKey)"
                  :to="`${localePath('/dashboard/quotes')}?filter=${s.status}`"
                />
              </div>

              <!-- [EL-DASHBOARD-ALERTS] — 2 grosses tuiles d'alerte
                   - « Urgent », rouge plein : une cliente qui attend un
                     devis corrigé, un mariage proche sans réponse, un
                     devis déposé mais pas envoyé.
                   - « À relancer », rose : les devis sans réponse depuis
                     plus de 7 jours.
                   Un clic ouvre une fenêtre avec les personnes concernées.
                   Une tuile sans personne ne s'affiche pas. -->
              <div
                v-if="urgentAlerts.length || followUps.length"
                class="mt-3 grid gap-3 sm:grid-cols-2"
              >
                <StatTile
                  v-if="urgentAlerts.length"
                  tone="urgent"
                  icon="AlertTriangle"
                  :count="urgentAlerts.length"
                  :label="t('dashboard.section_urgent')"
                  :detail="t('dashboard.urgent_hint')"
                  aria-haspopup="dialog"
                  @click="openAlerts = 'urgent'"
                />
                <StatTile
                  v-if="followUps.length"
                  tone="follow_up"
                  icon="Send"
                  :count="followUps.length"
                  :label="t('dashboard.section_follow_up')"
                  :detail="
                    t('dashboard.follow_up_hint', { days: staleDays })
                  "
                  aria-haspopup="dialog"
                  @click="openAlerts = 'follow_up'"
                />
              </div>

              <!-- [EL-DASHBOARD-ALERTS-MODAL] — Les personnes concernées
                   Toutes les lignes, sans limite. Un clic ouvre la fiche
                   de la demande et ferme la fenêtre. -->
              <BaseModal
                :is-open="openAlerts !== null"
                :title="
                  openAlerts === 'urgent'
                    ? t('dashboard.section_urgent')
                    : t('dashboard.section_follow_up')
                "
                :subtitle="
                  openAlerts === 'urgent'
                    ? t('dashboard.urgent_hint')
                    : t('dashboard.follow_up_hint', { days: staleDays })
                "
                :close-button-text="t('common.close')"
                compact
                @close="openAlerts = null"
              >
                <div class="flex flex-col gap-2">
                  <QuoteAlertRow
                    v-for="item in openAlerts === 'urgent'
                      ? urgentAlerts
                      : followUps"
                    :key="item.id"
                    :urgent="openAlerts === 'urgent'"
                    :to="localePath('/dashboard/quotes/' + item.id)"
                    :title="item.name"
                    :detail="item.detail"
                    @click="openAlerts = null"
                  />
                </div>
              </BaseModal>

              <!-- Agenda : un dossier n'avance qu'après son rendez-vous -->
              <div
                v-if="upcomingMeetings.length > 0"
                class="mt-6 flex flex-col gap-2"
              >
                <div class="flex items-center justify-between mb-1">
                  <span
                    class="text-xs font-medium uppercase tracking-wider text-dark/50"
                  >
                    {{ t("dashboard.section_meetings") }}
                  </span>
                  <span class="text-xs font-medium text-dark/50">
                    {{ upcomingMeetings.length }}
                  </span>
                </div>

                <button
                  v-for="item in upcomingMeetings"
                  :key="item.id"
                  class="flex items-start gap-3 px-4 py-3 rounded-2xl text-sm text-left transition-all bg-cream-dark hover:bg-cream text-dark"
                  @click="
                    navigateTo(
                      localePath('/dashboard/quotes/' + item.id)
                    )
                  "
                >
                  <span
                    class="w-2 h-2 rounded-full shrink-0 bg-yellow-400 mt-1.5"
                  ></span>
                  <span class="flex flex-col gap-0.5">
                    <span class="font-medium">{{ item.name }}</span>
                    <span class="text-dark/60">
                      {{ meetingLabel(item) }}
                    </span>
                  </span>
                  <IconLucid
                    name="ChevronRight"
                    size="xs"
                    class="ml-auto shrink-0 text-gray-400 mt-1"
                  />
                </button>
              </div>

            </template>
          </div>

          <!-- Textes du site : ouvre l'accueil en mode modification -->
          <DashboardNavCard
            :to="textEditPath"
            icon="Pencil"
            :title="t('dashboard.nav_text_edit')"
            :description="t('dashboard.page_site_texts_desc')"
            :status="
              textEditActive ? t('dashboard.text_edit_active') : undefined
            "
          />
          <DashboardNavCard
            :to="localePath('/dashboard/galleries')"
            icon="Images"
            :title="t('dashboard.nav_photos')"
            :description="t('dashboard.nav_photos_desc')"
          />
          </div>

          <div class="mt-4 md:mt-5 space-y-4 md:space-y-5">
            <!-- Agenda en mode simple : la semaine et les prochaines
                 exceptions. On modifie sur la page Agenda. -->
            <DashboardNavCard
              :to="localePath('/dashboard/agenda')"
              icon="Calendar"
              wide
              :title="t('dashboard.nav_agenda')"
              :description="t('dashboard.nav_agenda_desc')"
            >
              <AvailabilitySummary />
            </DashboardNavCard>

            <div class="grid gap-4 md:gap-5 sm:grid-cols-2">
              <DashboardNavCard
                :to="localePath('/dashboard/personalisation')"
                icon="Palette"
                :title="t('dashboard.nav_personalisation')"
                :description="t('dashboard.nav_personalisation_desc')"
              />
              <DashboardNavCard
                :to="localePath('/dashboard/avis')"
                icon="Star"
                :title="t('dashboard.nav_reviews')"
                :description="t('dashboard.page_testimonials_desc')"
              />
            </div>

            <!-- Guide : une astuce tirée au hasard dans les articles, sous
                 un trait fin, sans fond blanc (fondue dans la carte) -->
            <DashboardNavCard
              :to="localePath('/dashboard/guide')"
              icon="BookOpen"
              wide
              :title="t('dashboard.nav_guide')"
              :description="t('dashboard.nav_guide_desc')"
            >
              <span
                v-if="tip"
                class="flex gap-3 border-t border-dark/10 pt-4 text-sm
                  leading-relaxed text-gray-600"
              >
                <IconLucid
                  name="Lightbulb"
                  size="sm"
                  :stroke-width="1.5"
                  class="mt-0.5 shrink-0 text-gray-600"
                />
                <span>
                  <span class="font-semibold text-dark">
                    {{ t("guide.tip") }} :
                  </span>
                  {{ tip.text }}
                </span>
              </span>
            </DashboardNavCard>
          </div>
        </div>
      </section>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { useI18n } from "vue-i18n";
import type { QuoteRequest } from "~/server/utils/quotes-types";

definePageMeta({
  ssr: false,
  layout: 'dashboard',
  middleware: ['auth-admin'],
  pageTransition: false,
  layoutTransition: false,
});

const { t, locale } = useI18n();
const localePath = useLocalePath();
const user = useSupabaseUser();
const router = useRouter();
const pageTitle = useState<string | null>("dashboard-page-title", () => null);
pageTitle.value = null;

// Ouvre l'accueil du site en mode modification des textes
// Mode modification des textes ouvert : la carte passe en vert
const { active: textEditActive } = useTextEditMode();
const textEditPath = computed(
  () => `${localePath("/")}?${TEXT_EDIT_QUERY}=1`,
);

// Astuce du guide, tirée au hasard à chaque visite
const { tips } = useGuideArticles();
const tipIndex = ref<number | null>(null);
const tip = computed(() =>
  tipIndex.value === null ? null : tips.value[tipIndex.value] ?? null,
);

const contentPages = [
  { key: "dashboard.page_events", descKey: "dashboard.page_events_desc", icon: "PartyPopper", to: "/dashboard" },
  { key: "dashboard.page_workshops", descKey: "dashboard.page_workshops_desc", icon: "Flower2", to: "/dashboard" },
];

// Greeting
const greeting = computed(() => {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return t("dashboard.greeting_morning");
  if (hour >= 12 && hour < 18) return t("dashboard.greeting_afternoon");
  return t("dashboard.greeting_evening");
});

const MOTIVATION_COUNT = 8;
const motivationalQuote = computed(() => {
  const index = Math.floor(Math.random() * MOTIVATION_COUNT) + 1;
  return t(`dashboard.motivation_${index}`);
});

const userDisplayName = computed(() => {
  if (!user.value?.email) return "";
  const emailPart = user.value.email.split("@")[0];
  return emailPart.charAt(0).toUpperCase() + emailPart.slice(1);
});

// Quotes
const { adminFetch } = useAdminFetch();
const quotes = ref<QuoteRequest[]>([]);
const loadingQuotes = ref(true);

const fetchQuotes = async () => {
  loadingQuotes.value = true;
  try {
    const res = await adminFetch<{ success: boolean; data: QuoteRequest[] }>("/api/quotes");
    quotes.value = res.data;
  } catch (err) {
    console.error("Error fetching quotes:", err);
  } finally {
    loadingQuotes.value = false;
  }
};

onMounted(() => {
  fetchQuotes();
  tipIndex.value = Math.floor(Math.random() * tips.value.length);
});

// Pipeline statuses config
const pipelineStatuses = [
  { status: "new", labelKey: "dashboard.quotes_filter_new" },
  { status: "contacted", labelKey: "dashboard.quotes_filter_contacted" },
  { status: "quote_sent", labelKey: "dashboard.quotes_filter_quote_sent" },
  { status: "signed", labelKey: "dashboard.quotes_filter_signed" },
  { status: "completed", labelKey: "dashboard.quotes_filter_completed" },
] as const;

const statusCount = (status: string) =>
  quotes.value.filter((q) => q.status === status).length;

const daysUntil = (dateStr: string) => {
  const d = new Date(dateStr);
  const now = new Date();
  return Math.floor(
    (d.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
  );
};

const quoteName = (q: QuoteRequest) =>
  q.partner2_name
    ? `${q.partner1_name} & ${q.partner2_name}`
    : q.partner1_name;

/**
 * Rendez-vous à venir.
 *
 * Un dossier ne peut pas avancer avant son rendez-vous : ce bloc est donc
 * un agenda, pas une file de travail. Le filtre porte sur la date du
 * rendez-vous plutôt que sur le statut, pour rester juste entre le moment
 * où un rendez-vous passe et le passage du cron le lendemain matin.
 */
const upcomingMeetings = computed(() =>
  quotes.value
    .filter(
      (q) =>
        q.meeting_date &&
        q.status !== "completed" &&
        q.status !== "cancelled" &&
        daysUntil(q.meeting_date) >= 0
    )
    .map((q) => ({
      id: q.id,
      name: quoteName(q),
      date: q.meeting_date as string,
      time: q.meeting_time || null,
      inDays: daysUntil(q.meeting_date as string),
    }))
    .sort((a, b) => a.inDays - b.inDays)
);

const formatMeetingDate = (iso: string) =>
  new Date(iso).toLocaleDateString(locale.value, {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

const meetingLabel = (m: (typeof upcomingMeetings.value)[number]) => {
  const params = {
    date: formatMeetingDate(m.date),
    time: m.time || "",
    days: m.inDays,
  };
  if (m.inDays === 0) return t("dashboard.meeting_today", params);
  if (m.inDays === 1) return t("dashboard.meeting_tomorrow", params);
  return t("dashboard.meeting_in_days", params);
};

/**
 * Alertes, en 2 groupes.
 *
 * Urgent (rouge), dans cet ordre :
 * 0. une cliente qui demande une modification : elle attend un devis
 *    corrigé ;
 * 1. un devis sans réponse alors que le mariage est dans moins de 60
 *    jours (avec ou sans relance déjà due), le mariage le plus proche
 *    d'abord ;
 * 2. un devis déposé mais jamais envoyé : la cliente n'a rien reçu.
 *
 * À relancer (blanc) : les autres devis sans réponse depuis plus de 7
 * jours (même règle que l'étiquette « Relance » du suivi des demandes).
 * Le mariage le plus proche d'abord ; sans date de mariage, à la fin, le
 * devis le plus ancien d'abord.
 *
 * Avant, les relances étaient en rouge comme les vrais problèmes : 5
 * lignes rouges identiques, qu'on finissait par ne plus lire.
 */
const ALERT_WEDDING_DAYS = 60;
const staleDays = STALE_AFTER_DAYS;

// Fenêtre ouverte depuis une tuile d'alerte
const openAlerts = ref<"urgent" | "follow_up" | null>(null);

type UrgentAlert = {
  id: string;
  name: string;
  detail: string;
  priority: number;
  days: number;
};
type FollowUp = {
  id: string;
  name: string;
  detail: string;
  weddingDays: number | null;
  sentDays: number;
};

const formatWeddingDate = (iso: string) =>
  new Date(`${iso.slice(0, 10)}T12:00:00`).toLocaleDateString(locale.value, {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

const alertGroups = computed(() => {
  const urgent: UrgentAlert[] = [];
  const followUp: FollowUp[] = [];

  for (const q of quotes.value) {
    if (q.status === "completed" || q.status === "cancelled") continue;

    const name = quoteName(q);
    const weddingDays = q.wedding_date ? daysUntil(q.wedding_date) : null;
    const weddingSoon =
      weddingDays !== null &&
      weddingDays >= 0 &&
      weddingDays <= ALERT_WEDDING_DAYS;

    if (isRevisionRequested(q)) {
      urgent.push({
        id: q.id,
        name,
        detail: t("dashboard.urgent_revision"),
        priority: 0,
        days: -1,
      });
      continue;
    }

    if (isQuoteStale(q)) {
      const sentDays = daysSinceQuoteSent(q);
      if (weddingSoon) {
        urgent.push({
          id: q.id,
          name,
          detail: t("dashboard.urgent_awaiting_reply", { days: weddingDays }),
          priority: 1,
          days: weddingDays as number,
        });
        continue;
      }
      const sent = t("dashboard.follow_up_sent", { days: sentDays });
      followUp.push({
        id: q.id,
        name,
        detail:
          q.wedding_date && weddingDays !== null && weddingDays >= 0
            ? `${t("dashboard.follow_up_wedding", {
                date: formatWeddingDate(q.wedding_date),
              })} · ${sent}`
            : sent.charAt(0).toUpperCase() + sent.slice(1),
        weddingDays: weddingDays !== null && weddingDays >= 0
          ? weddingDays
          : null,
        sentDays,
      });
      continue;
    }

    if (weddingDays === null || weddingDays < 0) continue;

    const proposals = q.project_proposals || [];
    if (proposals.length === 0) continue;

    // Un devis déposé sans que le bouton "Envoyer" ait été cliqué : la
    // cliente n'a rien reçu. C'est une action de Laetitia qui manque, pas
    // une réponse de la cliente : alerte non conditionnée à la proximité
    // du mariage.
    const sent = q.status === "quote_sent" || q.status === "signed";

    if (!sent) {
      urgent.push({
        id: q.id,
        name,
        detail: t("dashboard.urgent_not_sent"),
        priority: 2,
        days: weddingDays,
      });
      continue;
    }

    if (!weddingSoon) continue;

    // Sans réponse = la cliente n'a ni validé ni demandé de révision.
    const awaiting = proposals.some(
      (p) => p.status === "pending" || p.status === "viewed"
    );
    if (!awaiting) continue;

    urgent.push({
      id: q.id,
      name,
      detail: t("dashboard.urgent_awaiting_reply", { days: weddingDays }),
      priority: 1,
      days: weddingDays,
    });
  }

  urgent.sort((a, b) => a.priority - b.priority || a.days - b.days);
  followUp.sort(
    (a, b) =>
      (a.weddingDays ?? Infinity) - (b.weddingDays ?? Infinity) ||
      b.sentDays - a.sentDays
  );
  return { urgent, followUp };
});

const urgentAlerts = computed(() => alertGroups.value.urgent);
const followUps = computed(() => alertGroups.value.followUp);

useHead({
  title: t("dashboard.page_title"),
});
</script>
