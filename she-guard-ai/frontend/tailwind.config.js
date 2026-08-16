/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        base: {
          bg: "#070B1A",
          surface: "#10182E",
        },
        brand: {
          indigo: "#6C63FF",
          purple: "#9D4EDD",
          violet: "#7C3AED",
        },
        safe: "#34D399",
        warn: "#F5B454",
        danger: "#F5455C",
      },
      fontFamily: {
        display: ["Space Grotesk", "sans-serif"],
        body: ["Inter", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 40px rgba(124, 58, 237, 0.25)",
        "glow-danger": "0 0 40px rgba(245, 69, 92, 0.35)",
        "glow-safe": "0 0 30px rgba(52, 211, 153, 0.25)",
      },
      backgroundImage: {
        "grid-glow": "radial-gradient(circle at 20% 20%, rgba(124,58,237,0.18), transparent 40%), radial-gradient(circle at 80% 0%, rgba(108,99,255,0.15), transparent 35%)",
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "float": "float 6s ease-in-out infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-12px)" },
        },
      },
    },
  },
  plugins: [],
}
