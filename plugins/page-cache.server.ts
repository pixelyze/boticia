/**
 * Signale une page dont une donnée n'a pas pu être lue (base injoignable) :
 * elle ne doit pas être gardée en cache.
 */
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.hook("app:rendered", () => {
    const errors = Object.values(nuxtApp.payload._errors ?? {});
    const event = useRequestEvent(nuxtApp);
    if (event && errors.some(Boolean)) event.context.pageDataFailed = true;
  });
});
