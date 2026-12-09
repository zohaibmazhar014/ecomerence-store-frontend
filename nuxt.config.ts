export default defineNuxtConfig({
  compatibilityDate: "2026-07-11",

  devtools: {
    enabled: false,
  },

  app: {
    head: {
      title: "ZH Sports — Cricket Store",
      htmlAttrs: { lang: "en" },
      link: [
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        {
          rel: "preconnect",
          href: "https://fonts.gstatic.com",
          crossorigin: "",
        },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap",
        },
      ],
      meta: [
        {
          name: "description",
          content:
            "ZH Sports — premium cricket bats, gear, and apparel for players who mean business.",
        },
      ],
    },
  },

  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE,
    },
  },

  modules: ["@pinia/nuxt", "@vueuse/nuxt"],

  css: ["~/assets/scss/style.scss", "@vueform/multiselect/themes/default.css"],
});
