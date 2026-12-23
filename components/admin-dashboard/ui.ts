// ─── Shared design tokens (mirrors the user dashboard styling) ──────────────

export const CARD =
  "relative overflow-hidden rounded-3xl border border-border bg-card " +
  "dark:bg-[#070908] dark:border-white/[0.07] dark:border-t-emerald-400/25 " +
  "dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.11)_0%,rgba(16,185,129,0.03)_30%,rgba(0,0,0,0)_60%)]";

export const TILE =
  "rounded-2xl border border-border bg-muted/30 " +
  "dark:border-white/[0.08] dark:bg-[#0b0d0c] " +
  "dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.06)_0%,rgba(0,0,0,0)_55%)]";

export const GREEN_TILE =
  "bg-emerald-900/10 dark:bg-[#0d3b2e] border border-emerald-500/20 dark:border-emerald-400/20";

export const ACCENT = "text-emerald-600 dark:text-emerald-300";

export const PRIMARY_BTN =
  "group flex cursor-pointer items-center justify-center gap-2 rounded-full " +
  "border border-emerald-400/30 bg-[#0d3b2e] text-emerald-100 font-bold text-sm " +
  "transition-all duration-300 hover:bg-[#11503d] hover:border-emerald-400/50 " +
  "active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed";

export const SECONDARY_BTN =
  "flex items-center justify-center gap-2 rounded-full border border-border bg-muted/40 " +
  "text-foreground font-semibold text-sm cursor-pointer transition-all " +
  "dark:border-white/15 dark:bg-white/[0.04] hover:bg-muted dark:hover:bg-white/[0.08] " +
  "disabled:opacity-50 disabled:cursor-not-allowed";

export const DANGER_BTN =
  "flex items-center justify-center gap-2 rounded-full bg-destructive text-white " +
  "font-bold text-sm cursor-pointer transition-all hover:bg-destructive/90 " +
  "disabled:opacity-50 disabled:cursor-not-allowed";

export const CARD_TITLE =
  "text-base font-bold tracking-tight flex items-center gap-2 text-foreground";

export const LABEL = "text-xs font-semibold text-muted-foreground";

export const DIVIDER = "border-border dark:border-white/[0.06]";

export const INPUT =
  "w-full rounded-2xl border border-border bg-muted/30 text-foreground " +
  "dark:border-white/10 dark:bg-white/[0.03] " +
  "text-sm outline-none transition-colors placeholder:text-muted-foreground/60 " +
  "focus:border-emerald-400/40 focus:ring-2 focus:ring-emerald-400/10";

// Page header pattern used across the user dashboard
export const PAGE_TITLE =
  "text-2xl font-extrabold tracking-tight text-foreground";

export const PAGE_SUBTITLE =
  "text-muted-foreground text-sm md:whitespace-nowrap";
