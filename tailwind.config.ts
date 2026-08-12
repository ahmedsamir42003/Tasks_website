import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    container: { center: true, padding: "1rem", screens: { "2xl": "1400px" } },
    extend: {
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        sans: ["var(--font-sans)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      colors: {
        base: {
          950: "#070912",
          900: "#0B0E17",
          850: "#0F1320",
          800: "#131826",
          700: "#1B2233",
          600: "#262F45",
          500: "#3A4560",
        },
        primary: {
          DEFAULT: "#6C5CE7",
          soft: "#8B7CF6",
          glow: "#4F8DFD",
        },
        success: "#22C55E",
        warning: "#F59E0B",
        danger: "#EF4444",
        ai: "#A855F7",
        mlops: "#FB923C",
        ml: "#3B82F6",
        interview: "#F43F5E",
        stage: {
          1: "#22C55E",
          2: "#3B82F6",
          3: "#A855F7",
          4: "#FB923C",
          5: "#F43F5E",
        },
      },
      borderRadius: {
        lg: "0.75rem",
        md: "0.5rem",
        sm: "0.375rem",
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(108,92,231,0.35), 0 0 24px -4px rgba(108,92,231,0.45)",
        "glow-sm": "0 0 0 1px rgba(108,92,231,0.25), 0 0 12px -2px rgba(108,92,231,0.35)",
      },
      backgroundImage: {
        "grid-faint":
          "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
      },
      backgroundSize: { grid: "32px 32px" },
      keyframes: {
        "fade-up": { "0%": { opacity: "0", transform: "translateY(8px)" }, "100%": { opacity: "1", transform: "translateY(0)" } },
        "pulse-glow": { "0%,100%": { opacity: "1" }, "50%": { opacity: "0.6" } },
        "scan": { "0%": { transform: "translateY(-100%)" }, "100%": { transform: "translateY(100%)" } },
      },
      animation: {
        "fade-up": "fade-up 0.4s ease-out",
        "pulse-glow": "pulse-glow 2s ease-in-out infinite",
        scan: "scan 3s linear infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
export default config;
