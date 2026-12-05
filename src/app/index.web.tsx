import { router } from "expo-router";
import type { ReactNode } from "react";
import { useApp } from "@/components/AppProvider";
import { FingerprintDemo } from "@/components/landing/FingerprintDemo";
import { landingCss } from "@/components/landing/landingCss";

/**
 * Web only (D54): the website's front page for the judges. Native opens on Home (index.tsx).
 * Quick exit and SOS stay one tap away, as on every app destination.
 */

const EDHS_SUMMARY =
  "https://ess.gov.et/wp-content/uploads/2026/07/ethiopia-demographic-and-health-survey-edhs-2024_25-summary-report.pdf";

type Feature = { name: string; text: string; tag?: string };
type Stage = { number: string; name: string; line: string; features: Feature[]; shot: string; shotAlt: string };

const stages: Stage[] = [
  {
    number: "01",
    name: "Prevent",
    line: "Before anything happens.",
    shot: "/landing/prevent.png",
    shotAlt: "The Image Shield screen in the Mishigua app",
    features: [
      {
        name: "Image Shield",
        text: "Fingerprints a photo you want protected. Resized or lightly cropped copies still match. In this demo it shows how a participating platform could block re-uploads; it does not block real social media.",
      },
      {
        name: "Evidence Vault",
        text: "Save screenshots with the time and a link. They stay on your device until you delete them.",
      },
      {
        name: "Report Helper",
        text: "Drafts a TikTok report for you to check and copy. Mishigua never submits it.",
      },
      {
        name: "Consent Shield",
        tag: "Concept",
        text: "Our idea for platforms that ask your permission before anyone posts your face.",
      },
    ],
  },
  {
    number: "02",
    name: "Respond",
    line: "While it’s happening.",
    shot: "/landing/respond.png",
    shotAlt: "The Send SOS confirmation in the Mishigua app",
    features: [
      {
        name: "SOS",
        text: "Tap SOS and confirm. Your phone opens a text to up to 5 saved contacts with your location, then the dialer with the police (991) ready. You press send and call.",
      },
      {
        name: "Going out",
        text: "Tell contacts where you’re going and when you’ll check in. The phone app reminds you; it never alerts anyone on its own.",
      },
      {
        name: "Quick exit",
        text: "Exit swaps the screen for a blank page at once. Hold the blank page to come back. It does not hide the app from your phone’s app switcher.",
      },
    ],
  },
  {
    number: "03",
    name: "Recover",
    line: "Afterwards.",
    shot: "/landing/recover.png",
    shotAlt: "The Immediate help screen in the Mishigua app",
    features: [
      {
        name: "AI guide",
        tag: "In progress",
        text: "Being built by our teammates. It will point you to helplines and SOS straight away if you’re in danger.",
      },
      {
        name: "Counsellors",
        text: "Demo listings show how you would find support. The listings are fictional.",
      },
      {
        name: "Helplines",
        text: "Police and free legal advice, one tap away.",
      },
    ],
  },
];

const staysOnDevice: [string, string][] = [
  ["Photos", "Image Shield keeps only fingerprints, never the photo."],
  ["Evidence", "Screenshots stay until you delete them. Nothing expires on its own."],
  ["Contacts", "Up to 5 people, saved only on your device."],
  ["Location", "Taken once, when you send SOS or a Going out message. It is not kept."],
  ["Your identity", "No account and no sign-in. There is no Mishigua server holding your data."],
];

const limits = [
  "Your phone’s own backups may still include saved evidence. The app tells you this before you save.",
  "Quick exit does not hide the app from your phone’s app switcher.",
  "On this website, everything is kept in this browser until you clear its site data.",
];

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="section" aria-labelledby={`${id}-title`}>
      <div className="container">
        <h2 id={`${id}-title`} className="section-title">
          {title}
        </h2>
        {children}
      </div>
    </section>
  );
}

export default function FrontPage() {
  const { colors, colorScheme, enterQuickExit, toggleAppearance } = useApp();
  const openApp = () => router.push("/home");
  const openSos = () => router.push("/sos");

  return (
    <div className="landing" data-scheme={colorScheme}>
      <style>{landingCss(colors, colorScheme)}</style>

      <header className="topbar">
        <div className="container topbar-inner">
          <a className="brand" href="/" aria-label="Mishigua, home">
            <img className="brand-emblem" src="/brand/emblem-header.png" alt="Mishigua" width={37} height={28} />
            <span className="brand-name" aria-hidden="true">Mishigua</span>
            <span className="brand-amharic" lang="am" aria-hidden="true">
              ምሽጓ
            </span>
          </a>
          <nav className="nav" aria-label="Sections">
            <a href="#how">How it works</a>
            <a href="#privacy">Privacy</a>
            <a href="#help">Get help</a>
          </nav>
          <div className="topbar-actions">
            <button
              type="button"
              className="chip chip-quiet hide-small"
              onClick={toggleAppearance}
              aria-label={`Switch to ${colorScheme === "dark" ? "light" : "dark"} appearance`}
            >
              {colorScheme === "dark" ? "Light" : "Dark"}
            </button>
            <button
              type="button"
              className="chip chip-quiet"
              onClick={enterQuickExit}
              aria-label="Quick exit"
              title="Immediately replaces this page with a plain background"
            >
              Exit
            </button>
            <button type="button" className="chip chip-sos" onClick={openSos} aria-label="SOS">
              SOS
            </button>
            <button type="button" className="chip chip-primary hide-small" onClick={openApp}>
              Open the app
            </button>
          </div>
        </div>
      </header>

      <main>
        <section className="hero" aria-labelledby="hero-title">
          <div className="container hero-inner">
            <div className="hero-copy">
              <img
                className="hero-logo"
                src={colorScheme === "dark" ? "/brand/logo-full-dark.png" : "/brand/logo-full.png"}
                alt="Mishigua (ምሽጓ)"
                width={128}
                height={128}
              />
              <h1 id="hero-title">Safety tools for women facing online abuse in Ethiopia</h1>
              <p className="lede">
                Protect your photos, get help in one tap, and keep evidence for later. Your photos, contacts and
                evidence stay on your device.
              </p>
              <div className="hero-actions">
                <button type="button" className="button button-primary" onClick={openApp}>
                  Open the app
                </button>
                <a className="text-link" href="#how">
                  How it works
                </a>
              </div>
            </div>
            <FingerprintDemo />
          </div>
        </section>

        <Section id="why" title="Why we built it">
          <div className="why">
            <p className="stat">
              <span className="stat-figure">24%</span>
              <span className="stat-text">
                of women aged 15–49 in Ethiopia have experienced physical violence since age 15.{" "}
                <a href={EDHS_SUMMARY} target="_blank" rel="noreferrer">
                  EDHS 2024–25 summary report ↗
                </a>
              </span>
            </p>
            <div className="why-text">
              <p>
                Mishigua focuses on abuse that happens online: photos shared without consent, threats and
                harassment. It gives women one place on their own phone to protect themselves, act fast and recover.
              </p>
              <p>
                The name is Amharic for “her stronghold” (<span lang="am">ምሽጓ</span>). Everything it keeps, it keeps
                inside her own phone.
              </p>
            </div>
          </div>
        </Section>

        <Section id="how" title="How it works">
          <ol className="stages">
            {stages.map((stage) => (
              <li key={stage.name} className="stage">
                <div className="stage-copy">
                  <p className="stage-number">{stage.number}</p>
                  <h3 className="stage-name">{stage.name}</h3>
                  <p className="stage-line">{stage.line}</p>
                  <dl className="features">
                    {stage.features.map((feature) => (
                      <div key={feature.name} className="feature">
                        <dt>
                          {feature.name}
                          {feature.tag && <span className="tag">{feature.tag}</span>}
                        </dt>
                        <dd>{feature.text}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
                <div className="phone">
                  <img src={stage.shot} alt={stage.shotAlt} width={390} height={760} loading="lazy" />
                </div>
              </li>
            ))}
          </ol>
        </Section>

        <Section id="privacy" title="What stays on your device">
          <div className="privacy">
            <ul className="keeps">
              {staysOnDevice.map(([name, text]) => (
                <li key={name}>
                  <span className="keep-dot" aria-hidden="true" />
                  <span>
                    <strong>{name}.</strong> {text}
                  </span>
                </li>
              ))}
            </ul>
            <div className="limits">
              <h3>What we can’t promise</h3>
              <ul>
                {limits.map((limit) => (
                  <li key={limit}>{limit}</li>
                ))}
              </ul>
            </div>
          </div>
        </Section>

        <Section id="help" title="Need help now?">
          <div className="help">
            <a className="hotline" href="tel:991">
              <span className="hotline-number">991</span>
              <span className="hotline-text">Police emergency</span>
            </a>
            <a className="hotline" href="tel:7711">
              <span className="hotline-number">7711</span>
              <span className="hotline-text">
                Free legal advice from the Ethiopian Women Lawyers Association (EWLA). Toll-free, in Amharic, Afan
                Oromo and Tigrigna.
              </span>
            </a>
            <div className="help-sos">
              <p>Send your location to the people you trust.</p>
              <button type="button" className="button button-sos" onClick={openSos}>
                Open SOS
              </button>
            </div>
          </div>
          <p className="source">
            Numbers checked on 5 December 2026 against UNFPA Ethiopia and the US State Department’s Ethiopia page.
          </p>
        </Section>
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <div className="brand">
            <img className="brand-emblem" src="/brand/emblem-header.png" alt="Mishigua" width={32} height={24} />
            <span className="brand-name" aria-hidden="true">Mishigua</span>
          </div>
          <p>
            Built for the BRUH-Enat Women’s Tech Innovation Hackathon 2026. A demo: listings are fictional and no real
            personal data is used.
          </p>
          <button type="button" className="text-button" onClick={openApp}>
            Open the app
          </button>
        </div>
      </footer>
    </div>
  );
}
