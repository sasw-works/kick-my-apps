// Figma "Section 04" 4153:1824 — headline + 4 equal-width role cards, 60x60 icon tile each (3D icons from /public/audience).
// Card body text is kept verbatim from Figma, including its truncated template string
// ("...lack of  resources, and failed") — to be swapped for real copy later.

"use client";

import { useTheme } from "./ThemeProvider";

const A = "/audience/";

function Icon({ image }) {
  return (
    <div className="au-icon">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={A + image} alt="" width={44} height={44} />
    </div>
  );
}

const CARDS = [
  {
    title: "UX and UI Designers",
    body: "Catch usability friction and inconsistent patterns before they ship, backed by real screenshots.",
    image: "designers.png",
  },
  {
    title: "Product Owners",
    body: "Turn scattered store reviews into a prioritized roadmap, ranked by real impact on your score.",
    image: "product-owners.png",
  },
  {
    title: "VoC Teams",
    body: "Track every App Store and Play Store review in one place, and hear what customers are really saying.",
    image: "voc-teams.png",
  },
  {
    title: "Developers",
    body: "Skip the guesswork: every finding ships with a concrete, code-level fix ready to implement.",
    image: "developers.png",
  },
];


export default function AudienceSection() {
  const { theme } = useTheme();
  const light = theme === "light";
  const c = light
    ? { cardBg: "#eff1f4", cardBorder: "transparent", iconBg: "#f7f8fa", iconBorder: "#e3e8f0", title: "#1a2b3b", body: "#757e90" }
    : { cardBg: "#15181e", cardBorder: "transparent", iconBg: "#1c2026", iconBorder: "transparent", title: "#ffffff", body: "#a1a1a1" };
  return (
    <section className="kma-audience" aria-label="Who it's for">
      <style>{`
        .kma-audience {
          width: 100%;
          max-width: 1170px;
          margin: 90px auto 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 50px;
        }
        .au-headline { display: flex; flex-direction: column; align-items: center; gap: 10px; text-align: center; }
        .au-title { margin: 0; font-size: 42px; line-height: 57.6px; font-weight: 400; color: var(--chalk); max-width: 724px; }
        .au-sub { margin: 0; font-size: var(--fs-18); line-height: 28px; font-weight: 400; color: var(--muted); }

        .au-cards { display: flex; align-items: stretch; gap: 17px; width: 100%; }
        .au-card {
          flex: 1 1 0;
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 32px;
          padding: 28px;
          background: ${c.cardBg};
          border: 1px solid ${c.cardBorder};
          border-radius: 12px;
          box-sizing: border-box;
        }
        .au-icon { position: relative; flex-shrink: 0; width: 60px; height: 60px; background: ${c.iconBg}; border: 1px solid ${c.iconBorder}; border-radius: 10px; box-sizing: border-box; }
        .au-icon img { position: absolute; left: 7px; top: 7px; display: block; width: 44px; height: 44px; object-fit: contain; }
        .au-card-title { font-size: 18px; line-height: 20px; font-weight: 400; color: ${c.title}; }
        .au-card-body { margin-top: 16px; font-size: 16px; line-height: 24px; font-weight: 400; color: ${c.body}; }

        @media (max-width: 900px) {
          .au-cards { flex-wrap: wrap; }
          .au-card { flex: 1 1 calc(50% - 9px); }
        }
        @media (max-width: 560px) {
          .au-title { font-size: 32px; line-height: 1.25; }
          .au-sub { white-space: normal; }
          .au-cards { flex-direction: column; }
          .au-card { flex: 1 1 auto; }
        }
      `}</style>
      <div className="au-headline">
        <h2 className="au-title">One platform, every role on your team</h2>
        <p className="au-sub">
          From designers to developers, everyone gets the exact feedback they need, in a format they can act on.
        </p>
      </div>
      <div className="au-cards">
        {CARDS.map((c) => (
          <div className="au-card" key={c.title}>
            <Icon image={c.image} />
            <div>
              <div className="au-card-title">{c.title}</div>
              <div className="au-card-body">{c.body}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
