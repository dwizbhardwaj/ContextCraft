import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          950: "#0a0a14",
          900: "#0f0f1a",
          800: "#161625",
        },
        accent: {
          400: "#a78bfa",
          500: "#7c6aff",
        },
        teal: {
          400: "#2dd4bf",
        },
        amber: {
          400: "#fbbf24",
        },
        coral: {
          400: "#fb7185",
        },
        green: {
          400: "#34d399",
        },
      },
      fontFamily: {
        heading: ["var(--font-space-grotesk)", "system-ui", "sans-serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        sm: "var(--radius-sm)",
        DEFAULT: "var(--radius-md)",
        md: "var(--radius-md)",
        lg: "var(--radius-lg)",
        xl: "var(--radius-xl)",
      },
      spacing: {
        sidebar: "16rem",
        "sidebar-collapsed": "4.5rem",
        topbar: "4rem",
      },
      boxShadow: {
        glow: "0 0 20px -2px rgba(124, 106, 255, 0.45)",
        "glow-sm": "0 0 12px -2px rgba(124, 106, 255, 0.35)",
        glass: "0 8px 32px -8px rgba(0, 0, 0, 0.6)",
      },
      backgroundImage: {
        "accent-gradient":
          "linear-gradient(135deg, #7c6aff 0%, #a78bfa 50%, #2dd4bf 100%)",
        "glass-gradient":
          "linear-gradient(135deg, rgba(124,106,255,0.08) 0%, rgba(22,22,37,0.4) 100%)",
      },
      keyframes: {
        "gradient-pan": {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        "pulse-glow": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.6" },
        },
      },
      animation: {
        "gradient-pan": "gradient-pan 6s ease infinite",
        "pulse-glow": "pulse-glow 2s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
