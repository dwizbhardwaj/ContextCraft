/**
 * Shared Clerk appearance config that matches the ContextCraft dark theme.
 * Used by ClerkProvider and the custom sign-in / sign-up pages.
 */
export const clerkAppearance = {
  variables: {
    colorPrimary: "#7c6aff",
    colorBackground: "#0f0f1a",
    colorInputBackground: "#161625",
    colorInputText: "#f4f4f8",
    colorText: "#f4f4f8",
    colorTextSecondary: "#a1a1b5",
    colorTextOnPrimaryBackground: "#ffffff",
    colorDanger: "#fb7185",
    colorSuccess: "#34d399",
    colorWarning: "#fbbf24",
    borderRadius: "0.75rem",
    fontFamily: "var(--font-inter), system-ui, sans-serif",
  },
  elements: {
    rootBox: "w-full",
    card: "bg-bg-900/80 backdrop-blur-xl border border-white/10 shadow-glass",
    headerTitle: "font-heading text-white",
    headerSubtitle: "text-[#a1a1b5]",
    socialButtonsBlockButton:
      "bg-white/5 border border-white/10 text-white hover:bg-white/10 transition-colors",
    socialButtonsBlockButtonText: "text-white",
    dividerLine: "bg-white/10",
    dividerText: "text-[#6b6b80]",
    formFieldLabel: "text-[#a1a1b5]",
    formFieldInput:
      "bg-bg-800 border border-white/10 text-white focus:ring-2 focus:ring-[#7c6aff]/60",
    formButtonPrimary:
      "bg-[#7c6aff] hover:bg-[#7c6aff]/90 text-white shadow-[0_0_20px_-2px_rgba(124,106,255,0.45)] normal-case",
    footer: "hidden",
    footerAction: "text-[#a1a1b5]",
    footerActionLink: "text-[#a78bfa] hover:text-[#7c6aff]",
    identityPreviewEditButton: "text-[#a78bfa]",
    formFieldInputShowPasswordButton: "text-[#6b6b80] hover:text-white",
  },
} as const;
