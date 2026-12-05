import type { ColorScheme, ThemeTokens } from "@/theme/tokens";

/**
 * Styles for the website front page (D54). Colours come only from the spec palette (tokens.ts);
 * the page adds no new hues. In dark mode, filled buttons take dark text: white on the dark-mode
 * accent and SOS colours falls under 4.5:1.
 */
export function landingCss(c: ThemeTokens, scheme: ColorScheme): string {
  const onFill = scheme === "dark" ? c.background : "#FFFFFF";
  const hairline = `color-mix(in srgb, ${c.text} 10%, transparent)`;
  const raised =
    scheme === "dark"
      ? "none"
      : "0 1px 1px rgba(42,29,51,.05), 0 2px 2px rgba(42,29,51,.05), 0 4px 4px rgba(42,29,51,.05), 0 8px 8px rgba(42,29,51,.05)";

  return `
.landing {
  height: 100%;
  overflow-y: auto;
  background: ${c.background};
  color: ${c.text};
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans Ethiopic", Nyala, Ebrima, sans-serif;
  font-size: 16px;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
  scroll-padding-top: 80px;
}
@media (prefers-reduced-motion: no-preference) { .landing { scroll-behavior: smooth; } }
.landing *, .landing *::before, .landing *::after { box-sizing: border-box; }
:where(.landing) :where(h1, h2, h3, p, dl, dd, ol, ul, figure) { margin: 0; padding: 0; }
:where(.landing) :where(ul, ol) { list-style: none; }
:where(.landing) a { color: inherit; }
.landing :focus-visible { outline: 2px solid ${c.accent}; outline-offset: 2px; border-radius: 6px; }
.landing [lang="am"] { font-family: "Noto Sans Ethiopic", Nyala, Ebrima, "Kefa", system-ui, sans-serif; }

.container { width: 100%; max-width: 1120px; margin: 0 auto; padding: 0 32px; }

/* Top bar */
.topbar { position: sticky; top: 0; z-index: 10; background: ${c.surface}; border-bottom: 1px solid ${hairline}; }
.topbar-inner { display: flex; align-items: center; gap: 24px; min-height: 64px; }
.brand { display: inline-flex; align-items: center; gap: 10px; text-decoration: none; }
.brand-emblem { display: block; flex: none; }
.brand-name { font-size: 17px; font-weight: 600; }
.brand-amharic { font-size: 15px; color: ${c.muted}; }
.nav { display: flex; gap: 4px; margin-left: 16px; }
.nav a { padding: 8px 12px; border-radius: 8px; font-size: 15px; color: ${c.muted}; text-decoration: none; }
.topbar-actions { display: flex; gap: 8px; margin-left: auto; }
.chip { min-height: 44px; min-width: 44px; padding: 0 14px; border-radius: 12px; border: 1px solid transparent; font: inherit; font-size: 14px; font-weight: 600; cursor: pointer; }
.chip-quiet { background: transparent; border-color: ${hairline}; color: ${c.text}; }
.chip-sos { background: ${c.danger}; color: ${onFill}; }
.chip-primary { background: ${c.accent}; color: ${onFill}; }

/* Buttons */
.button { display: inline-flex; align-items: center; justify-content: center; min-height: 48px; padding: 0 20px; border-radius: 12px; border: 1px solid transparent; font: inherit; font-size: 15px; font-weight: 600; cursor: pointer; }
.button-primary { background: ${c.accent}; color: ${onFill}; }
.button-secondary { background: ${c.surface}; border-color: ${hairline}; color: ${c.text}; }
.button-sos { background: ${c.danger}; color: ${onFill}; }
.button:active, .chip:active { transform: scale(.97); }
.button, .chip, .nav a, .hotline, .text-button { transition: background-color 150ms ease, transform 150ms cubic-bezier(.32,.72,0,1); }
.text-button { background: none; border: 0; padding: 12px 4px; font: inherit; font-size: 15px; font-weight: 500; color: ${c.muted}; cursor: pointer; text-decoration: underline; text-underline-offset: 3px; }
.text-link { font-size: 15px; font-weight: 500; color: ${c.text}; text-underline-offset: 3px; }
@media (hover: hover) and (pointer: fine) {
  .nav a:hover { background: ${c.tint}; color: ${c.text}; }
  .chip-quiet:hover, .button-secondary:hover { background: ${c.tint}; }
  .hotline:hover { background: ${c.tint}; }
  .text-button:hover { color: ${c.text}; }
}

/* Hero */
.hero { padding: 96px 0 112px; }
.hero-inner { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, .85fr); gap: 64px; align-items: center; }
.hero-logo { display: block; width: 128px; height: 128px; margin-bottom: 32px; }
.hero h1 { font-size: clamp(38px, 4.8vw, 60px); line-height: 1.06; font-weight: 600; letter-spacing: -0.022em; text-wrap: balance; max-width: 15ch; }
.lede { margin-top: 24px; font-size: 19px; line-height: 30px; color: ${c.muted}; max-width: 34rem; text-wrap: pretty; }
.hero-actions { display: flex; align-items: center; gap: 20px; margin-top: 32px; flex-wrap: wrap; }

/* Live fingerprint demo */
.demo { background: ${c.surface}; border: 1px solid ${hairline}; border-radius: 24px; padding: 28px; box-shadow: ${raised}; display: grid; gap: 12px; justify-items: start; }
.demo-grids { display: flex; flex-wrap: wrap; gap: 20px; margin-bottom: 8px; }
.demo-figure { display: grid; gap: 10px; }
.demo-caption { display: flex; align-items: center; gap: 8px; }
.demo-thumb { width: 28px; height: 28px; object-fit: cover; border-radius: 6px; }
.demo-hash { font-family: ui-monospace, "Cascadia Mono", Consolas, monospace; font-size: 12px; color: ${c.muted}; letter-spacing: .04em; }
.demo-waiting { font-size: 13px; color: ${c.muted}; }
.demo-title { font-size: 20px; font-weight: 600; }
.demo-body { font-size: 15px; line-height: 22px; color: ${c.muted}; max-width: 30rem; }
.demo-small { font-size: 13px; line-height: 20px; }
.demo-note { font-size: 15px; font-weight: 500; }
.demo-note-safe { color: ${c.safe}; }
.demo-note-error { color: ${c.danger}; }
.demo-result { font-size: 17px; line-height: 26px; font-weight: 600; max-width: 30rem; }
.demo-result.is-match { color: ${c.danger}; }
.demo-actions { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; margin-top: 4px; }

/* Sections */
.section { padding: 96px 0; border-top: 1px solid ${hairline}; }
.section-title { font-size: clamp(28px, 3.2vw, 40px); line-height: 1.15; font-weight: 600; letter-spacing: -0.01em; margin-bottom: 48px; text-wrap: balance; }

.why { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 64px; align-items: start; }
.stat { display: grid; gap: 16px; }
.stat-figure { font-size: clamp(104px, 15vw, 192px); line-height: .9; font-weight: 600; letter-spacing: -0.04em; color: ${c.accent}; font-variant-numeric: tabular-nums; }
.stat-text { font-size: 19px; line-height: 30px; max-width: 26rem; }
.stat-text a { color: ${c.muted}; font-size: 15px; white-space: nowrap; }
.why-text { display: grid; gap: 20px; font-size: 19px; line-height: 30px; color: ${c.muted}; padding-top: 8px; }
.why-text p:first-child { color: ${c.text}; }

.stages { display: grid; gap: 96px; }
.stage { display: grid; grid-template-columns: minmax(0, 1fr) 300px; gap: 80px; align-items: center; }
.stage-number { font-size: 15px; color: ${c.muted}; font-variant-numeric: tabular-nums; }
.stage-name { font-size: 32px; line-height: 1.15; font-weight: 600; letter-spacing: -0.01em; margin-top: 4px; }
.stage-line { font-size: 17px; color: ${c.muted}; margin-top: 4px; }
.features { display: grid; gap: 24px; margin-top: 32px; max-width: 36rem; }
.feature dt { font-size: 17px; font-weight: 600; display: flex; align-items: center; gap: 8px; }
.feature dd { font-size: 15px; line-height: 24px; color: ${c.muted}; margin-top: 4px; text-wrap: pretty; }
.tag { font-size: 12px; font-weight: 500; line-height: 16px; padding: 2px 8px; border-radius: 6px; background: ${c.tint}; color: ${c.accent}; }
.phone { width: 300px; padding: 8px; border-radius: 40px; background: ${c.surface}; border: 1px solid ${hairline}; box-shadow: ${raised}; overflow: hidden; }
.phone img { display: block; width: 100%; height: auto; border-radius: 31px; }

.privacy { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, .8fr); gap: 64px; align-items: start; }
.keeps { display: grid; gap: 20px; }
.keeps li { display: grid; grid-template-columns: 12px 1fr; gap: 16px; align-items: baseline; font-size: 17px; line-height: 26px; color: ${c.muted}; }
.keeps strong { color: ${c.text}; font-weight: 600; }
.keep-dot { width: 10px; height: 10px; border-radius: 50%; background: ${c.safe}; transform: translateY(-1px); }
.limits { background: ${c.surface}; border: 1px solid ${hairline}; border-radius: 20px; padding: 24px; }
.limits h3 { font-size: 17px; font-weight: 600; margin-bottom: 12px; }
.limits ul { display: grid; gap: 12px; }
.limits li { font-size: 15px; line-height: 22px; color: ${c.muted}; }

.help { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; align-items: stretch; }
.hotline { display: grid; align-content: start; gap: 8px; padding: 24px; border-radius: 20px; background: ${c.surface}; border: 1px solid ${hairline}; text-decoration: none; }
.hotline-number { font-size: 48px; line-height: 1; font-weight: 600; letter-spacing: -0.022em; font-variant-numeric: tabular-nums; }
.hotline-text { font-size: 15px; line-height: 22px; color: ${c.muted}; }
.help-sos { display: grid; align-content: space-between; gap: 16px; padding: 24px; border-radius: 20px; background: ${c.tint}; }
.help-sos p { font-size: 17px; line-height: 26px; }
.source { margin-top: 24px; font-size: 13px; color: ${c.muted}; }

.footer { border-top: 1px solid ${hairline}; padding: 40px 0 56px; }
.footer-inner { display: flex; align-items: center; gap: 24px; flex-wrap: wrap; }
.footer p { flex: 1; min-width: 16rem; font-size: 14px; line-height: 22px; color: ${c.muted}; }

/* Tablet */
@media (max-width: 960px) {
  .nav { display: none; }
  .hero { padding: 64px 0 80px; }
  .hero-inner, .why, .privacy { grid-template-columns: 1fr; gap: 48px; }
  .stage { grid-template-columns: 1fr; gap: 40px; }
  .phone { justify-self: center; }
  .help { grid-template-columns: 1fr; }
  .section { padding: 72px 0; }
}
/* Phone */
@media (max-width: 560px) {
  .container { padding: 0 20px; }
  .hide-small { display: none; }
  .brand-amharic { display: none; }
  .topbar-inner { gap: 12px; }
  .hero { padding: 48px 0 64px; }
  .hero-logo { width: 96px; height: 96px; margin-bottom: 24px; }
  .lede, .why-text, .stat-text { font-size: 17px; line-height: 27px; }
  .demo { padding: 20px; }
  .section-title { margin-bottom: 32px; }
  .stages { gap: 72px; }
}
@media print {
  .landing { height: auto; overflow: visible; }
  .topbar { position: static; }
  .topbar-actions, .demo-actions, .demo .button { display: none; }
  .section { padding: 40px 0; break-inside: avoid-page; }
  .stage { break-inside: avoid; }
}
`;
}
