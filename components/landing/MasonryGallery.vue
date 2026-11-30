<template>
  <BentoGallery
    page="home"
    :tagline="$t('portfolio.tagline')"
    :title="$t('portfolio.title')"
    :lightbox-title="$t('portfolio.title')"
    bg-class="bg-cream-light"
  />
</template>

<script setup>
const { t } = useI18n();
</script>
