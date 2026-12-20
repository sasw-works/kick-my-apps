"use client";

// Figma "cards" (Pricing) 4159:769 — headline (same duplicated copy as Audience) + toggle + 3 cards.
// Monthly/Yearly prices are placeholders until real billing is wired up.

import { useState } from "react";
import { X } from "lucide-react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useSignInModal } from "./SignInModalProvider";

// Prices are placeholders until real billing is wired up.
// Every plan shares the same feature rows (so all three cards stay the same height and
// checkmarks line up); each plan just marks a row active/inactive, or overrides its label
// with a plan-specific value (e.g. report counts). Kept short, and only lists features that
// actually exist today (no SSO / API / Slack yet).
const FEATURES = [
  { key: "ai", label: "AI reports per month", starter: "2 AI reports / month", professional: "10 AI reports / month", enterprise: "Unlimited AI reports" },
  { key: "compare", label: "Comparison reports per month", starter: "1 comparison report / month", professional: "3 comparison reports / month", enterprise: "Unlimited comparison reports" },
  { key: "pulse", label: "Monitored apps", starter: "2 apps (yours or others')", professional: "10 apps (yours or others')", enterprise: "Unlimited apps" },
  { key: "sidebyside", label: "Side-by-side app comparison", starter: true, professional: true, enterprise: true },
  { key: "share", label: "Report sharing & PDF export", starter: true, professional: true, enterprise: true },
  { key: "priority", label: "Priority support (24h response)", starter: false, professional: true, enterprise: true },
  { key: "seats", label: "Unlimited seats", starter: false, professional: false, enterprise: true },
];

const PLANS = [
  {
    tag: "Freemium",
    key: "starter",
    monthly: { price: "€0", duration: "Free forever" },
    yearly: { price: "€0", duration: "Free forever" },
    desc: "For curious founders and designers testing the value of feedback intelligence.",
    cta: "Choose Freemium",
    ctaStyle: "glass",
    ctaAction: "signup",
    highlight: false,
  },
  {
    tag: "Professional",
    key: "professional",
    monthly: { price: "€12", duration: "/ month" },
    yearly: { price: "€8", duration: "/ month" },
    desc: "For PMs, UX leads, and founders who need continuous competitive intelligence.",
    cta: "Choose Professional",
    ctaStyle: "solid",
    ctaAction: "signup",
    highlight: true,
  },
  {
    tag: "Enterprise",
    key: "enterprise",
    monthly: { price: "Custom", duration: null },
    yearly: { price: "Custom", duration: null },
    desc: "For teams that need custom limits, unlimited seats, and dedicated support.",
    cta: "Contact us",
    ctaStyle: "glass",
    ctaHref: "mailto:support@kickmyapps.com?subject=Enterprise%20plan%20inquiry",
    highlight: false,
  },
];

function Check() {
  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img className="pr-check" src="/dark/pricing/check.svg" alt="" width={20} height={20} />
  );
}

export default function PricingSection() {
  const [yearly, setYearly] = useState(true);
  const { open: openSignIn } = useSignInModal();
  const { data: session } = useSession();
  const router = useRouter();

  // Free and Pro CTAs both start the sign-up flow (there's no real billing/checkout yet, so
  // "Upgrade to Pro" can only get someone into an account for now). Signed-in visitors skip the
  // modal -- it auto-closes for an authenticated session, so the button would look dead.
  // "Contact us" isn't handled here: it's a plain mailto link (see ctaHref on the plan).
  const handleCta = (plan) => {
    if (plan.ctaAction === "signup") {
      if (session) router.push("/console");
      else openSignIn();
    }
  };

  return (
    <section className="kma-pricing" aria-label="Pricing">
      <style>{`
        .kma-pricing {
          width: 100%;
          max-width: 1170px;
          margin: 150px auto 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 50px;
        }
        .pr-headline { margin-bottom: 25px; display: flex; flex-direction: column; align-items: center; gap: 16px; text-align: center; }
        .pr-title { max-width: 100%; }
        .pr-sub { margin: 0; font-size: var(--fs-18); line-height: 28px; font-weight: 400; color: var(--muted); }

        @media (max-width: 560px) { .kma-pricing { margin-top: 90px; } }

        /* toggle: 400x60 glass pill, 250x48 blue pill slides between the two halves */
        .pr-tab {
          position: relative;
          width: 400px;
          height: 60px;
          border-radius: 114px;
          background: var(--glass-bg);
          border: 1px solid var(--glass-border);
          -webkit-backdrop-filter: blur(var(--glass-blur));
          backdrop-filter: blur(var(--glass-blur));
        }
        .pr-tab-thumb {
          position: absolute;
          top: 5px;
          left: 5px;
          width: 194px;
          height: 48px;
          border-radius: 114px;
          background: var(--blue-100);
          transition: transform 0.25s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .pr-tab.pr-tab-yearly .pr-tab-thumb { transform: translateX(194px); }
        .pr-tab-btn {
          position: absolute;
          top: 0;
          width: 194px;
          height: 60px;
          background: transparent;
          border: none;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: var(--font-inter), sans-serif;
          font-size: 16px;
          font-weight: 500;
          line-height: 24px;
          color: var(--chalk);
          cursor: pointer;
          z-index: 1;
        }
        /* the sliding thumb sits under whichever tab is active; that one needs white text
           regardless of theme, the other stays readable against the glass pill. */
        .pr-tab:not(.pr-tab-yearly) .pr-tab-btn:first-of-type { color: #ffffff; }
        .pr-tab.pr-tab-yearly .pr-tab-btn:last-of-type { color: #ffffff; }
        .kma-dark .pr-tab-btn { color: #ffffff; }
        .pr-tab-btn:first-of-type { left: 5px; }
        .pr-tab-btn:last-of-type { left: 199px; }

        .pr-cards { display: flex; align-items: stretch; gap: 32px; width: 100%; }
        .pr-card {
          flex: 1 1 0;
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 10px;
          padding: 32px;
          background: var(--surface);
          border: 1px solid var(--ink-3);
          border-radius: 24px;
          box-sizing: border-box;
        }
        .kma-dark .pr-card { background: var(--surface); border-color: transparent; }
        .kma-dark .pr-card-highlight { border-color: #6fd3fe; }
        .pr-card-highlight { border-color: #6fd3fe; }
        .pr-tag {
          align-self: flex-start;
          padding: 16px 24px;
          background: var(--ink-2);
          border: 1px solid var(--ink-3);
          border-radius: 999px;
          font-size: 14px;
          line-height: 14px;
          color: var(--muted);
          white-space: nowrap;
        }
        .kma-dark .pr-tag { background: var(--ink-2); border-color: transparent; }
        .kma-dark .pr-sep { border-top-color: #313238; }
        .pr-price-row { display: flex; align-items: flex-end; gap: 8px; height: 66px; margin-top: 24px; }
        .pr-price { font-size: 60px; line-height: 66px; font-weight: 500; letter-spacing: 1px; color: var(--chalk); white-space: nowrap; }
        .pr-duration { padding-bottom: 6px; font-size: 16px; line-height: 24px; color: var(--muted); white-space: nowrap; }
        .pr-desc { margin: 10px 0 0; padding: 0 10px; font-size: 16px; line-height: 24px; color: var(--muted); }
        .pr-sep { margin: 32px 0 0; border: none; border-top: 1px solid var(--ink-3); }
        .pr-list { list-style: none; margin: 20px 0 0; padding: 0; display: flex; flex-direction: column; gap: 20px; width: 100%; }
        .pr-list li { display: flex; align-items: center; gap: 16px; font-size: 16px; line-height: 24px; color: var(--muted); white-space: nowrap; }
        .pr-list-inactive { color: color-mix(in srgb, var(--muted) 55%, transparent) !important; }
        .pr-x { flex-shrink: 0; display: block; color: color-mix(in srgb, var(--muted) 45%, transparent); }
        .pr-check { display: block; flex-shrink: 0; }
        .pr-cta-wrap { margin-top: 32px; }
        .pr-cta {
          width: 100%;
          height: 56px;
          border-radius: 114px;
          font-family: var(--font-inter), sans-serif;
          font-size: var(--fs-18);
          font-weight: 400;
          letter-spacing: var(--ls-body);
          line-height: 24px;
          cursor: pointer;
          transition: filter 0.2s ease, transform 0.2s ease;
        }
        .pr-cta:hover { transform: translateY(-1px); }
        /* "Contact us" is a mailto link rather than a button: center its label like a button does,
           drop the underline, and keep the border inside the 100% width. */
        a.pr-cta { display: flex; align-items: center; justify-content: center; text-decoration: none; box-sizing: border-box; }
        .pr-cta-glass {
          background: var(--glass-bg);
          border: 1px solid var(--glass-border);
          -webkit-backdrop-filter: blur(var(--glass-blur));
          backdrop-filter: blur(var(--glass-blur));
          color: var(--chalk);
        }
        .pr-cta-solid { background: var(--blue-100); border: none; color: #ffffff; }
        .pr-cta-solid:hover { filter: brightness(1.08); }

        @media (max-width: 1040px) {
          .pr-list li { font-size: 15px; }
        }
        @media (max-width: 900px) {
          .pr-cards { flex-wrap: wrap; }
          .pr-card { flex: 1 1 calc(50% - 16px); }
          .pr-list li { white-space: normal; font-size: 16px; }
        }
        @media (max-width: 720px) {
          .pr-sub { white-space: normal; }
          .pr-tab { width: 100%; max-width: 400px; }
          .pr-tab-thumb, .pr-tab-btn { width: calc(50% - 5px); }
          .pr-tab.pr-tab-yearly .pr-tab-thumb { transform: translateX(calc(100% + 0.5px)); }
          .pr-tab-btn:last-of-type { left: auto; right: 5px; }
          .pr-cards { flex-direction: column; }
          .pr-card { flex: 1 1 auto; }
        }
      `}</style>
      <div className="pr-headline">
        <div className="kma-tag">Plans and pricing</div>
        <h2 className="pr-title kma-h2-spec">Simple pricing, real answers</h2>
        <p className="pr-sub">
          Start free and see what&apos;s hurting your app today.<br className="kma-br" /> Upgrade whenever you need deeper, more frequent insight.
        </p>
      </div>

      <div className={`pr-tab${yearly ? " pr-tab-yearly" : ""}`}>
        <div className="pr-tab-thumb" aria-hidden="true" />
        <button type="button" className="pr-tab-btn" onClick={() => setYearly(false)}>
          Monthly
        </button>
        <button type="button" className="pr-tab-btn" onClick={() => setYearly(true)}>
          Yearly - Save 33%
        </button>
      </div>

      <div className="pr-cards">
        {PLANS.map((p) => {
          const cycle = yearly ? p.yearly : p.monthly;
          return (
            <div className={`pr-card${p.highlight ? " pr-card-highlight" : ""}`} key={p.tag}>
              <span className="pr-tag">{p.tag}</span>
              <div className="pr-price-row">
                <span className="pr-price">{cycle.price}</span>
                {cycle.duration && <span className="pr-duration">{cycle.duration}</span>}
              </div>
              <p className="pr-desc">{p.desc}</p>
              <hr className="pr-sep" />
              <ul className="pr-list">
                {FEATURES.map((f) => {
                  const value = f[p.key];
                  const active = Boolean(value);
                  const text = typeof value === "string" ? value : f.label;
                  return (
                    <li key={f.key} className={active ? "" : "pr-list-inactive"}>
                      {active ? <Check /> : <X className="pr-x" size={20} />}
                      <span>{text}</span>
                    </li>
                  );
                })}
              </ul>
              <div className="pr-cta-wrap">
                {p.ctaHref ? (
                  <a href={p.ctaHref} className={`pr-cta pr-cta-${p.ctaStyle}`}>
                    {p.cta}
                  </a>
                ) : (
                  <button type="button" className={`pr-cta pr-cta-${p.ctaStyle}`} onClick={() => handleCta(p)}>
                    {p.cta}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
