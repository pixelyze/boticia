<template>
  <div
    class="min-h-screen flex flex-col bg-white selection:bg-fuchsia-300 selection:text-fuchsia-900"
  >
    <!-- En-tête et menu de navigation (components/layout/DashboardHeader.vue) -->
    <DashboardHeader @open-account="accountOpen = true" />

    <main id="main-content" class="flex-1 flex flex-col">
      <slot />
    </main>
    <Footer v-if="!route.params.id" />

    <!-- [EL-DASHBOARD-ACCOUNT] — Fenêtre « Mon compte » (bouton en haut
         à droite) : le compte connecté et la déconnexion.
         Les autres rubriques sont dans le menu (DashboardHeader).
         « Mises à jour du site » n'est dans aucun menu : on y va par son
         adresse, /dashboard/changelog. -->
    <BaseModal
      :is-open="accountOpen"
      :title="$t('dashboard.account_title')"
      compact
      :close-button-text="$t('common.close')"
      @close="accountOpen = false"
    >
      <div v-if="user?.email" class="text-center">
        <p class="text-sm text-gray-600">{{ $t('dashboard.account_signed_in_as') }}</p>
        <p class="mt-1 font-semibold text-dark break-all">{{ user.email }}</p>
      </div>

      <Button
        type="button"
        icon="LogOut"
        class="w-full justify-center"
        @click="handleSignOut"
      >
        {{ $t('dashboard.sign_out') }}
      </Button>
    </BaseModal>
  </div>
</template>

<script setup lang="ts">
// Le client du module @nuxtjs/supabase : c'est lui qui détient la session
// (cookie). Un client créé à part n'a pas de session et ne déconnecte rien.
const supabase = useSupabaseClient();
const localePath = useLocalePath();
const router = useRouter();
const route = useRoute();

const user = useSupabaseUser();

// Fenêtre « Mon compte »
const accountOpen = ref(false);

// Keep useSiteTheme initialized in layout so theme applies on all dashboard pages
useSiteTheme();

const handleSignOut = async () => {
  accountOpen.value = false;
  await supabase.auth.signOut();
  router.push(localePath('/'));
};
</script>
