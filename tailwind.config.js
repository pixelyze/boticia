/** @type {import('tailwindcss').Config} */
export default {
  // Les effets de survol (hover:) ne s'appliquent qu'aux appareils avec une
  // souris : sur téléphone, ils restaient « collés » après un tap.
  future: {
    hoverOnlyWhenSupported: true,
  },
  content: [
    "./components/**/*.{js,vue,ts}",
    "./layouts/**/*.vue",
    "./pages/**/*.vue",
    "./plugins/**/*.{js,ts}",
    "./app.vue",
    "./error.vue",
  ],
  theme: {
    extend: {
      keyframes: {
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
      animation: {
        marquee: "marquee 40s linear infinite",
      },
      colors: {
        cream: "rgb(var(--color-cream) / <alpha-value>)",
        // Textes d'accent, couleur choisie dans le tableau de bord
        accent: "rgb(var(--color-accent) / <alpha-value>)",
        sage: "#8B9D77",
        terracotta: "#C4784B",
        dark: "#2B2B2B",
      },
      fontFamily: {
        sans: ["Source Sans 3", "sans-serif"],
        // Titres et paragraphes des pages publiques : duo choisi dans
        // Personnalisation (variables dans assets/css/main.css)
        heading: ["var(--font-heading)", "serif"],
        body: ["var(--font-body)", "Georgia", "serif"],
      },
    },
  },
  plugins: [],
};
