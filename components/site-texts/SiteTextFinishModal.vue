<template>
  <!-- [COMP-SITE-TEXT-FINISH] — Fin du mode modification
       S'ouvre avec « Terminer » quand des changements attendent. 2 choix
       bien expliqués : publier tout, ou tout annuler. Puis une
       confirmation quand c'est publié. -->
  <BaseModal
    :is-open="true"
    :title="
      done ? t('site_texts.published_title') : t('site_texts.finish_title')
    "
    compact
    :show-close-button="false"
    @close="done ? $emit('done') : $emit('close')"
  >
    <!-- [EL-SITE-TEXT-FINISH-DONE] — C'est publié -->
    <div v-if="done" class="space-y-6 text-center">
      <p class="text-gray-700">{{ t("site_texts.published_desc") }}</p>
      <Button
        variant="primary"
        type="button"
        icon="Check"
        @click="$emit('done')"
      >
        {{ t("common.close") }}
      </Button>
    </div>

    <div v-else class="space-y-6">
      <!-- [EL-SITE-TEXT-FINISH-LIST] — Les textes modifiés -->
      <div>
        <p class="font-semibold">
          {{ t("site_texts.finish_intro", { n: changes.length }, changes.length) }}
        </p>
        <p class="mt-3 text-sm text-gray-600">
          {{ t("site_texts.finish_list") }}
        </p>
        <ul class="mt-2 space-y-2">
          <li
            v-for="change in changes"
            :key="change.key"
            class="pl-3 border-l-2 border-accent text-sm text-gray-800
              line-clamp-2"
          >
            {{ change.text }}
          </li>
        </ul>
      </div>

      <!-- [EL-SITE-TEXT-FINISH-CHOICES] — Publier / Tout annuler -->
      <div class="space-y-3">
        <OptionButton
          icon="Send"
          :label="t('site_texts.publish')"
          :sublabel="t('site_texts.publish_desc')"
          :aria-disabled="publishing"
          @click="!publishing && $emit('publish')"
        />
        <OptionButton
          icon="Undo2"
          :label="t('site_texts.discard')"
          :sublabel="t('site_texts.discard_desc')"
          :aria-disabled="publishing"
          @click="!publishing && $emit('discard')"
        />
      </div>

      <p
        v-if="publishing"
        class="flex items-center gap-2 text-sm text-gray-600"
        aria-live="polite"
      >
        <IconLucid name="Loader2" size="xs" class="text-gray-600 animate-spin" />
        {{ t("site_texts.publishing") }}
      </p>
      <p v-if="error" class="font-semibold text-sm text-red-600" role="alert">
        {{ error }}
      </p>

      <div class="pt-4 border-t border-gray-200 flex justify-center">
        <Button
          type="button"
          :disabled="publishing"
          @click="$emit('close')"
        >
          {{ t("site_texts.keep_editing") }}
        </Button>
      </div>
    </div>
  </BaseModal>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";

defineProps<{
  /** Textes modifiés, dans la langue de la page */
  changes: { key: string; text: string }[];
  publishing: boolean;
  error: string;
  /** Vrai une fois publié */
  done: boolean;
}>();

defineEmits<{
  publish: [];
  discard: [];
  close: [];
  done: [];
}>();

const { t } = useI18n();
</script>
