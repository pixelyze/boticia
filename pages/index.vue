<template>
  <!-- ==========================================
       [PAGE-HOME] — Page d'accueil Boticia
       Layout : homepage | SSR : oui
       Tokens CSS utilisés :
         .hero-title — text-3xl md:text-5xl lg:text-6xl font-medium text-dark
         .section-tagline — text-base md:text-lg uppercase tracking-[0.3em] text-dark/60
         .section-title-lg — text-3xl md:text-[2.5rem] font-medium mt-4 text-dark
         .feature-number — text-base uppercase tracking-[0.2em] text-terracotta
         .feature-title — font-heading text-2xl md:text-4xl text-dark
         .feature-description — text-dark/60 text-lg md:text-xl leading-relaxed
         .step-number — font-heading text-6xl md:text-7xl text-terracotta/20
         .step-title — font-heading text-2xl md:text-3xl text-dark
         .step-description — text-dark/60 text-lg md:text-xl leading-relaxed
         .plan-name — font-heading text-3xl text-dark
         .plan-price — font-heading text-2xl text-dark
       ========================================== -->
  <div>

    <!-- ==========================================
         [SECTION-HERO] — Bannière principale plein écran
         Hauteur : h-screen max-h-[900px] | Background : bg-cream
         Contenu centré : logo + titre H1 + sous-titre italic
         Composant : components/landing/HeroSection.vue
         ========================================== -->
    <!-- [COMP-HERO] — Section hero
         [EL-HERO-LOGO] — Logo Boticia centré | h-36 md:h-64 lg:h-72 | Source : useSiteLogo()
         [EL-HERO-H1] — H1 métier + lieux | i18n : hero.heading_trade + hero.heading_places
         [EL-HERO-LINE-1] — Ligne 1 « Événements & corporate » | i18n : hero.line_1
         Responsive : Logo plus petit mobile, tailles texte adaptatives -->
    <HeroSection />

    <!-- ==========================================
         [SECTION-ALACARTE] — Bloc « Décoration florale », 3 cartes, sans bouton
         Padding : py-20 md:py-28 | Background : bg-white
         Composant : components/landing/AlaCarteSection.vue (v2 : AlaCarteSectionV2.vue)
         ========================================== -->
    <!-- Cartes beiges (v1) remises à la demande de Laëtitia, déc. 2026.
         v2 (colonnes séparées par des filets) gardée de côté : AlaCarteSectionV2 -->
    <AlaCarteSection />

    <!-- ==========================================
         [SECTION-MASONRY] — Galerie portfolio masonry
         Composant : components/landing/MasonryGallery.vue
         Data : API /api/galleries/portfolio
         Géré depuis /dashboard/galleries
         ========================================== -->
    <MasonryGallery />

    <!-- ==========================================
         [SECTION-INTRO] — Bloc d'introduction / philosophie
         Padding : py-20 md:py-28 | Background : bg-white
         Composant : components/landing/IntroSection.vue
         ========================================== -->
    <!-- [COMP-INTRO] — Section intro
         [EL-INTRO-TAGLINE] — Tagline | .section-tagline | i18n : intro.tagline
         [EL-INTRO-TITLE] — Titre H2 | .section-title-lg | i18n : intro.title
         [EL-INTRO-DESC] — Description | .feature-description | i18n : intro.description
         [EL-INTRO-PHOTO] — Grande photo à droite (5/6) | zone home.intro, sinon ouverture de Créations
         [EL-INTRO-CTA] — Bouton ghost | Composant Button variant="ghost" rightIcon="MoveRight"
           Lien vers /pricing | i18n : intro.cta -->
    <IntroSection />

    <!-- ==========================================
         [SECTION-FEATURES] — Fonctionnalités numérotées
         Padding : py-20 md:py-28 | Background : bg-cream
         Composant : components/landing/FeaturesSectionV2.vue (v1 : FeaturesSection.vue)
         ========================================== -->
    <!-- [COMP-FEATURES] — Section features
         [EL-FEATURES-TAGLINE] — Tagline | .section-tagline | i18n : features.tagline
         [EL-FEATURES-TITLE] — Titre H2 | .section-title-lg | i18n : features.title
         [EL-FEATURES-ITEM] — Feature x3 | max-w-xl | espacement space-y-16 md:space-y-20
           [EL-FEATURES-ITEM-TITLE] — Titre feature | .feature-title
           [EL-FEATURES-ITEM-DESC] — Description | .feature-description
         Data : 3 features computed depuis i18n
         Responsive : max-w-4xl centré -->
    <!-- v1 gardée de côté : <FeaturesSection /> -->
    <FeaturesSectionV2 />

    <!-- ==========================================
         [SECTION-PROCESS] — Étapes du processus (1-2-3)
         Padding : py-20 md:py-28 | Background : bg-white
         Composant : components/landing/ProcessSection.vue
         ========================================== -->
    <!-- [COMP-PROCESS] — Section process
         [EL-PROCESS-TAGLINE] — Tagline | .section-tagline | i18n : process.tagline
         [EL-PROCESS-TITLE] — Titre H2 | .section-title-lg | i18n : process.title
         [EL-PROCESS-STEP] — Step x3 | text-center | gap-16 md:gap-8
           [EL-PROCESS-NUMBER] — Numéro géant | .step-number (terracotta/20)
           [EL-PROCESS-STEP-TITLE] — Titre step | .step-title
           [EL-PROCESS-STEP-DESC] — Description | .step-description | max-w-xs centré
         Data : 3 steps computed depuis i18n
         Responsive : grid-cols-1 md:grid-cols-3 | max-w-5xl centré -->
    <!-- Retirée (nov. 2026) : faisait doublon avec les étapes du bloc
         Mariage juste en dessous. <ProcessSection /> -->

    <!-- ==========================================
         [SECTION-WEDDING-INTRO] — Bloc intro mariage
         Remplace l'ancienne BlockQuote. Même bloc en hero
         de la page Mariage.
         Composant : components/landing/WeddingIntroSectionV2.vue (v1 : WeddingIntroSection.vue)
         ========================================== -->
    <WeddingIntroSectionV2 title-tag="h2" bg-class="bg-white" />

    <!-- ==========================================
         [SECTION-FAQ] — Questions fréquentes (accordéon)
         Padding : py-20 md:py-28 | Background : bg-white
         Composant : components/landing/FAQSectionV2.vue (v1 : FAQSection.vue)
         ========================================== -->
    <!-- [COMP-FAQ] — Section FAQ
         [EL-FAQ-TAGLINE] — Tagline | .section-tagline | i18n : faq.tagline
         [EL-FAQ-TITLE] — Titre H2 | .section-title-lg | i18n : faq.title
         [COMP-FAQ-ACCORDION] — Composant FAQ | max-w-5xl centré
           Props : items (array of { question, answer })
           Data : 4 questions/réponses depuis i18n (faq.q1-q4, faq.a1-a4)
         [SLOT-FAQ-ITEMS] — Contenu dynamique i18n | 4 items min -->
    <!-- v1 gardée de côté (défilement) : <TestimonialsMarquee /> -->
    <TestimonialsSectionV2 />

    <!-- v1 gardée de côté : <FAQSection /> -->
    <FAQSectionV2 />

  </div>
</template>

<script setup lang="ts">
// [PAGE-HOME] — Layout : homepage | Head : titre dynamique i18n
definePageMeta({
  layout: 'homepage',
  pageTransition: false,
});

const { t, locale } = useI18n();
const config = useRuntimeConfig();
const route = useRoute();
const siteUrl = config.public.siteUrl;

useSeoMeta({
  ogTitle: t("seo.home_title"),
  ogDescription: t("hero.subtitle"),
  ogUrl: `${config.public.siteUrl}${route.path}`,
  ogLocale: locale.value === "fr" ? "fr_FR" : locale.value === "ja" ? "ja_JP" : "en_US",
  ogType: "website",
  twitterTitle: t("seo.home_title"),
  twitterDescription: t("hero.subtitle"),
});

useHead({
  title: t("seo.home_title"),
  meta: [
    {
      key: 'description',
      name: 'description',
      content: t('seo.home_description'),
    },
  ],
  // Pas de préchargement de photo : le hero affiche la photo choisie dans
  // le tableau de bord, déjà dans le HTML avec fetchpriority="high".
  script: [
    {
      // Nom du site, pour Google (affiché au-dessus du lien dans les résultats)
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
        url: `${siteUrl}/`,
        name: 'Boticia',
        alternateName: ['Boticia Provence', 'boticia.fr'],
        inLanguage: ['fr-FR', 'en-US', 'ja-JP'],
        publisher: { '@id': `${siteUrl}/#florist` },
      }),
    },
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: 'Boticia',
        url: siteUrl,
        logo: `${siteUrl}/logo-boticia.png`,
        sameAs: [
          'https://instagram.com/boticia_',
          'https://www.linkedin.com/in/la%C3%ABtitia-schaeffer-cr%C3%A9atrice-florale/',
          'https://www.facebook.com/BoticiaParis/',
          'https://fr.pinterest.com/Boticia_Paris/',
        ],
      }),
    },
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Florist',
        '@id': `${siteUrl}/#florist`,
        name: 'Boticia',
        alternateName: 'Boticia — Laëtitia Schaeffer',
        description: t('footer.description'),
        url: siteUrl,
        image: `${siteUrl}/logo-boticia.png`,
        logo: `${siteUrl}/logo-boticia.png`,
        priceRange: '€€-€€€',
        currenciesAccepted: 'EUR',
        paymentAccepted: 'Cash, Credit Card, Bank Transfer',
        // Adresse du studio : identique à l'INPI et à la fiche Google
        address: {
          '@type': 'PostalAddress',
          streetAddress: '410 rue de Cabrières Haut',
          postalCode: '13410',
          addressLocality: 'Lambesc',
          addressRegion: "Provence-Alpes-Côte d'Azur",
          addressCountry: 'FR',
        },
        areaServed: [
          { '@type': 'State', name: "Provence-Alpes-Côte d'Azur" },
          { '@type': 'Country', name: 'France' },
        ],
        founder: {
          '@type': 'Person',
          name: 'Laëtitia Schaeffer',
        },
        sameAs: [
          'https://instagram.com/boticia_',
          'https://www.linkedin.com/in/la%C3%ABtitia-schaeffer-cr%C3%A9atrice-florale/',
          'https://www.facebook.com/BoticiaParis/',
          'https://fr.pinterest.com/Boticia_Paris/',
        ],
        makesOffer: [
          {
            '@type': 'Offer',
            itemOffered: {
              '@type': 'Service',
              name: 'Décoration florale de mariage',
              url: `${siteUrl}/fr/mariages`,
            },
          },
          {
            '@type': 'Offer',
            itemOffered: {
              '@type': 'Service',
              name: 'Scénographie florale événementielle',
              url: `${siteUrl}/fr/evenements`,
            },
          },
          {
            '@type': 'Offer',
            itemOffered: {
              '@type': 'Service',
              name: "Ateliers d'art floral",
              url: `${siteUrl}/fr/ateliers`,
            },
          },
        ],
      }),
    },
  ],
});
</script>
