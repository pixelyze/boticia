/**
 * Mode modification des textes du site (pages publiques).
 *
 * Il s'ouvre depuis le tableau de bord (lien avec ?modifier-textes=1) et
 * reste ouvert pendant la visite, jusqu'à « Terminer » (publier ou tout
 * annuler). Il ne s'ouvre que pour un compte admin : le serveur le
 * vérifie aussi à la publication.
 */
const STORAGE_KEY = "boticia-modifier-textes";
export const TEXT_EDIT_QUERY = "modifier-textes";

export const useTextEditMode = () => {
  const active = useState("text-edit-mode", () => false);

  const finish = () => {
    active.value = false;
    sessionStorage.removeItem(STORAGE_KEY);
  };

  /** À appeler une fois, côté navigateur (app.vue). */
  const watchActivation = () => {
    const route = useRoute();
    const router = useRouter();

    watch(
      () => route.query[TEXT_EDIT_QUERY],
      async (asked) => {
        if (asked !== "1" && sessionStorage.getItem(STORAGE_KEY) !== "1") {
          return;
        }
        if (asked === "1") {
          const { [TEXT_EDIT_QUERY]: _, ...query } = route.query;
          router.replace({ query });
        }
        if (active.value) return;
        try {
          const { role } = await $fetch<{ role: string }>("/api/user/role");
          if (role !== "admin") return finish();
          sessionStorage.setItem(STORAGE_KEY, "1");
          active.value = true;
        } catch {
          finish();
        }
      },
      { immediate: true },
    );
  };

  return { active, finish, watchActivation };
};
