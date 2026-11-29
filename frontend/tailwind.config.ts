import type { Config } from "tailwindcss";

const colorFromHslVar = (name: string, fallbackOpacity = 1) => ({
  DEFAULT: `hsl(var(--${name}) / <alpha-value>)`,
  ...Object.fromEntries(
    [
      [50, 97], [100, 93], [200, 86], [300, 76],
      [400, 63], [500, 50], [600, 39], [700, 30],
      [800, 21], [900, 14], [950, 8],
    ].map(([step, l]) => [
      step,
      `hsl(var(--${name}-${step}, var(--${name}) ${l}% 1) / <alpha-value>)`,
    ]),
  ),
});

const subjectColorFromVar = (name: string) => ({
  DEFAULT: `hsl(var(--${name}) / <alpha-value>)`,
  ...Object.fromEntries(
    [
      [50, 97], [100, 94], [200, 86], [300, 76],
      [400, 64], [500, 52], [600, 40], [700, 32],
      [800, 23], [900, 15], [950, 8],
    ].map(([step, l]) => [
      step,
      `hsl(var(--${name}-${step}, var(--${name}) ${l}% 1) / <alpha-value>)`,
    ]),
  ),
});

const elevShadow = (step: string) => `var(--elev-${step})`;

const config: Config = {
  // Tailwind v4's DarkModeStrategy accepts "class", not the v3 ["class"] tuple.
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./features/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    screens: {
      xs: "0px",
      sm: "390px",
      md: "650px",
      lg: "1024px",
      xl: "1280px",
    },
    container: {
      center: true,
      padding: {
        DEFAULT: "1rem",
        sm: "1.5rem",
        lg: "2rem",
        xl: "3rem",
      },
      screens: {
        "2xl": "1440px",
      },
    },
    extend: {
      fontFamily: {
        sans: [
          "Inter",
          "Noto Sans",
          "Noto Sans Devanagari",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
        display: [
          "var(--font-display, 'Space Grotesk')",
          "Inter",
          "Noto Sans",
          "Noto Sans Devanagari",
          "system-ui",
          "sans-serif",
        ],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
        nepali: ["Noto Sans Devanagari", "Inter", "system-ui", "sans-serif"],
        numerical: ["Inter", "JetBrains Mono", "ui-sans-serif", "system-ui"],
      },
      letterSpacing: {
        tighterer: "-0.04em",
      },
      colors: {
        border: "hsl(var(--border) / <alpha-value>)",
        input: "hsl(var(--input, var(--border)) / <alpha-value>)",
        ring: "hsl(var(--ring, var(--primary)) / <alpha-value>)",
        background: "hsl(var(--background) / <alpha-value>)",
        foreground: "hsl(var(--foreground) / <alpha-value>)",
        primary: {
          DEFAULT: "hsl(var(--primary) / <alpha-value>)",
          foreground: "hsl(var(--primary-foreground) / <alpha-value>)",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary, var(--muted)) / <alpha-value>)",
          foreground: "hsl(var(--secondary-foreground, var(--muted-foreground)) / <alpha-value>)",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive, 0 72% 51%) / <alpha-value>)",
          foreground: "hsl(var(--destructive-foreground, 0 0% 98%) / <alpha-value>)",
        },
        muted: {
          DEFAULT: "hsl(var(--muted) / <alpha-value>)",
          foreground: "hsl(var(--muted-foreground) / <alpha-value>)",
        },
        accent: {
          DEFAULT: "hsl(var(--accent, var(--muted)) / <alpha-value>)",
          foreground: "hsl(var(--accent-foreground, var(--muted-foreground)) / <alpha-value>)",
        },
        popover: {
          DEFAULT: "hsl(var(--popover, var(--card)) / <alpha-value>)",
          foreground: "hsl(var(--popover-foreground, var(--card-foreground)) / <alpha-value>)",
        },
        card: {
          DEFAULT: "hsl(var(--card) / <alpha-value>)",
          foreground: "hsl(var(--card-foreground) / <alpha-value>)",
        },
        side: {
          DEFAULT: "hsl(var(--side, var(--card)) / <alpha-value>)",
          foreground: "hsl(var(--side-foreground, var(--card-foreground)) / <alpha-value>)",
          border: "hsl(var(--side-border, var(--border)) / <alpha-value>)",
          accent: "hsl(var(--side-accent, var(--primary)/0.12) / <alpha-value>)",
        },
        "ai-blue": "hsl(var(--ai-blue) / <alpha-value>)",
        "accent-cyan": colorFromHslVar("accent-cyan"),
        "accent-violet": colorFromHslVar("accent-violet"),
        "accent-emerald": colorFromHslVar("accent-emerald"),
        "accent-amber": colorFromHslVar("accent-amber"),
        "accent-rose": colorFromHslVar("accent-rose"),
        "subject-physics": subjectColorFromVar("subject-physics"),
        "subject-chemistry": subjectColorFromVar("subject-chemistry"),
        "subject-biology": subjectColorFromVar("subject-biology"),
        "subject-mathematics": subjectColorFromVar("subject-mathematics"),
        "subject-english": subjectColorFromVar("subject-english"),
        "subject-nepali": subjectColorFromVar("subject-nepali"),
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        xs: "calc(var(--radius) - 6px)",
        xl: "calc(var(--radius) + 4px)",
        "2xl": "calc(var(--radius) + 10px)",
      },
      boxShadow: {
        "elev-0": elevShadow("0"),
        "elev-1": elevShadow("1"),
        "elev-2": elevShadow("2"),
        "elev-3": elevShadow("3"),
        "elev-4": elevShadow("4"),
        "elev-5": elevShadow("5"),
        "elev-6": elevShadow("6"),
        "elev-7": elevShadow("7"),
        "card-viz": "0 1px 2px rgba(15,23,42,0.04), 0 18px 48px -24px rgba(15,23,42,0.30)",
        "inner-soft": "inset 0 1px 0 rgba(255,255,255,0.03), inset 0 0 0 1px rgba(148,163,184,0.08)",
      },
      gridTemplateColumns: {
        '18': 'repeat(18, minmax(0, 1fr))',
        'layout-viz': 'minmax(0, 1fr) minmax(280px, 24rem)',
      },
      fontSize: {
        "fluid-h1": "clamp(24px, 5vw, 48px)",
        "fluid-h2": "clamp(20px, 4vw, 36px)",
        "fluid-h3": "clamp(18px, 3vw, 28px)",
        "fluid-h4": "clamp(16px, 2.5vw, 24px)",
        "fluid-body": "clamp(14px, 2vw, 18px)",
        "fluid-small": "clamp(12px, 1.5vw, 16px)",
        "fluid-caption": "clamp(11px, 1.2vw, 14px)",
        "fluid-code": "clamp(13px, 1.8vw, 15px)",
      },
      lineHeight: {
        "fluid-h1": "clamp(32px, 5.5vw, 56px)",
        "fluid-h2": "clamp(28px, 4.5vw, 44px)",
        "fluid-h3": "clamp(24px, 3.5vw, 36px)",
        "fluid-h4": "clamp(22px, 3vw, 32px)",
        "fluid-body": "clamp(20px, 2.5vw, 28px)",
        "fluid-small": "clamp(16px, 2vw, 24px)",
        "fluid-caption": "clamp(14px, 1.8vw, 20px)",
        "fluid-code": "clamp(18px, 2.2vw, 24px)",
      },
      spacing: {
        'header-h': '3.5rem',
        'header-h-d': '4rem',
      },
      scale: {
        '101': '1.01',
      },
      keyframes: {
        "ornate-in": {
          "0%": { opacity: "0", transform: "translateY(4px) scale(0.995)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        "grid-pan": {
          "0%": { backgroundPosition: "0 0" },
          "100%": { backgroundPosition: "120px 120px" },
        },
        "blink": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.3" },
        },
        "skeleton-shimmer": {
          "0%": { backgroundPosition: "-1000px 0" },
          "100%": { backgroundPosition: "1000px 0" },
        },
        // ─── Page Transition Animations (prefers-reduced-motion compatible) ────
        "fade-scale-in": {
          "0%": { opacity: "0", transform: "scale(0.95)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        "fade-scale-out": {
          "0%": { opacity: "1", transform: "scale(1)" },
          "100%": { opacity: "0", transform: "scale(0.95)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "fade-out": {
          "0%": { opacity: "1" },
          "100%": { opacity: "0" },
        },
        "slide-in": {
          "0%": { opacity: "0", transform: "translateX(24px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        "slide-out": {
          "0%": { opacity: "1", transform: "translateX(0)" },
          "100%": { opacity: "0", transform: "translateX(-24px)" },
        },
        "scale-pop-in": {
          "0%": { opacity: "0", transform: "scale(0.9)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        "blur-reveal-in": {
          "0%": { opacity: "0", filter: "blur(8px)" },
          "100%": { opacity: "1", filter: "blur(0)" },
        },
      },
      animation: {
        "ornate-in": "ornate-in 380ms cubic-bezier(0.16, 1, 0.3, 1) both",
        "grid-pan": "grid-pan 60s linear infinite",
        "blink": "blink 1.4s ease-in-out infinite",
        "skeleton-shimmer": "skeleton-shimmer 2s ease-in-out infinite",
        "skeleton-shimmer-staggered": "skeleton-shimmer 2s ease-in-out infinite",
        // ─── Page Transition Animations ────────────────────────────────────
        "fade-scale-in": "fade-scale-in 300ms cubic-bezier(0.16, 1, 0.3, 1) both",
        "fade-scale-out": "fade-scale-out 200ms ease-out both",
        "fade-in": "fade-in 300ms ease-out both",
        "fade-out": "fade-out 200ms ease-out both",
        "slide-in": "slide-in 300ms cubic-bezier(0.16, 1, 0.3, 1) both",
        "slide-out": "slide-out 200ms ease-out both",
        "scale-pop-in": "scale-pop-in 300ms cubic-bezier(0.16, 1, 0.3, 1) both",
        "blur-reveal-in": "blur-reveal-in 300ms ease-out both",
      },
    },
  },
  plugins: [
    // Fluid typography plugin
    function ({ addBase, matchUtilities, e }: any) {
      // Add base fluid typography utilities
      matchUtilities(
        {
          "text-fluid": (value: string) => ({
            fontSize: value,
          }),
        },
        {
          values: {
            h1: "clamp(24px, 5vw, 48px)",
            h2: "clamp(20px, 4vw, 36px)",
            h3: "clamp(18px, 3vw, 28px)",
            h4: "clamp(16px, 2.5vw, 24px)",
            body: "clamp(14px, 2vw, 18px)",
            small: "clamp(12px, 1.5vw, 16px)",
            caption: "clamp(11px, 1.2vw, 14px)",
            code: "clamp(13px, 1.8vw, 15px)",
          },
        }
      );

      // Add preset combinations for common typography patterns
      addBase({
        ".prose-fluid-h1": {
          fontSize: "clamp(24px, 5vw, 48px)",
          lineHeight: "clamp(32px, 5.5vw, 56px)",
          fontWeight: "700",
          letterSpacing: "-0.02em",
        },
        ".prose-fluid-h2": {
          fontSize: "clamp(20px, 4vw, 36px)",
          lineHeight: "clamp(28px, 4.5vw, 44px)",
          fontWeight: "700",
          letterSpacing: "-0.01em",
        },
        ".prose-fluid-h3": {
          fontSize: "clamp(18px, 3vw, 28px)",
          lineHeight: "clamp(24px, 3.5vw, 36px)",
          fontWeight: "600",
          letterSpacing: "-0.005em",
        },
        ".prose-fluid-h4": {
          fontSize: "clamp(16px, 2.5vw, 24px)",
          lineHeight: "clamp(22px, 3vw, 32px)",
          fontWeight: "600",
          letterSpacing: "0em",
        },
        ".prose-fluid-body": {
          fontSize: "clamp(14px, 2vw, 18px)",
          lineHeight: "clamp(20px, 2.5vw, 28px)",
          fontWeight: "400",
          letterSpacing: "0em",
        },
        ".prose-fluid-small": {
          fontSize: "clamp(12px, 1.5vw, 16px)",
          lineHeight: "clamp(16px, 2vw, 24px)",
          fontWeight: "400",
          letterSpacing: "0.01em",
        },
        ".prose-fluid-caption": {
          fontSize: "clamp(11px, 1.2vw, 14px)",
          lineHeight: "clamp(14px, 1.8vw, 20px)",
          fontWeight: "500",
          letterSpacing: "0.02em",
        },
        ".prose-fluid-code": {
          fontSize: "clamp(13px, 1.8vw, 15px)",
          lineHeight: "clamp(18px, 2.2vw, 24px)",
          fontWeight: "500",
          letterSpacing: "0em",
        },
      });

      // Hover effect utility classes
      addBase({
        "@media (hover: hover)": {
          ".hover-shadow-lift": {
            "@apply transition-shadow duration-100 ease-in-out": {},
          },
          ".hover-shadow-lift:hover": {
            boxShadow: "var(--elev-3)",
          },
          ".hover-scale-101": {
            "@apply transition-transform duration-100 ease-in-out": {},
          },
          ".hover-scale-101:hover": {
            transform: "scale(1.01)",
          },
          ".hover-shadow-and-scale": {
            "@apply transition-all duration-100 ease-in-out": {},
          },
          ".hover-shadow-and-scale:hover": {
            boxShadow: "var(--elev-4)",
            transform: "scale(1.01)",
          },
        },
        "@media (hover: none)": {
          ".hover-shadow-lift:hover": {
            boxShadow: "inherit",
          },
          ".hover-scale-101:hover": {
            transform: "none",
          },
          ".hover-shadow-and-scale:hover": {
            boxShadow: "inherit",
            transform: "none",
          },
        },
      });
    },
  ],
};

export default config;
