// Figma "Section 04" 4153:1824 — headline + 4 equal-width role cards, 88x88 icon each, no tile (3D icons from /public/audience).
// Card body text is kept verbatim from Figma, including its truncated template string
// ("...lack of  resources, and failed") — to be swapped for real copy later.

"use client";

import { useTheme } from "./ThemeProvider";

const A = "/audience/";

function Icon({ image }) {
  return (
    <div className="au-icon">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={A + image} alt="" width={88} height={88} />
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
    ? { cardBg: "#eff1f4", cardBorder: "transparent", title: "#1a2b3b", body: "#757e90" }
    : { cardBg: "#15181e", cardBorder: "transparent", title: "#ffffff", body: "#a1a1a1" };
  return (
    <section className="kma-audience" aria-label="Who it's for">
      <style>{`
        /* Same width as the "Deep, but never messy" body above: 1428px, or the screen minus 24px each side
           (that section breaks out of its container the same way and scales to fit). */
        .kma-audience {
          position: relative;
          left: 50%;
          transform: translateX(-50%);
          width: min(1428px, calc(100vw - 48px));
          margin: 150px 0 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 50px;
        }
        .au-headline { margin-bottom: 25px; display: flex; flex-direction: column; align-items: center; gap: 16px; text-align: center; }
        .au-title { max-width: 100%; }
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
        .au-icon { position: relative; flex-shrink: 0; width: 88px; height: 88px; }
        .au-icon img { display: block; width: 88px; height: 88px; object-fit: contain; }
        .au-card-title { font-size: 18px; line-height: 20px; font-weight: 400; color: ${c.title}; }
        .au-card-body { margin-top: 16px; font-size: 16px; line-height: 24px; font-weight: 400; color: ${c.body}; }

        @media (max-width: 900px) {
          .au-cards { flex-wrap: wrap; }
          .au-card { flex: 1 1 calc(50% - 9px); }
        }
        @media (max-width: 560px) {
          .kma-audience { margin-top: 90px; }
          .au-sub { white-space: normal; }
          .au-cards { flex-direction: column; }
          .au-card { flex: 1 1 auto; }
        }
      `}</style>
      <div className="au-headline">
        <div className="kma-tag">Built for your whole team</div>
        <h2 className="au-title kma-h2-spec">One platform, every role on your team</h2>
        <p className="au-sub">
          From designers to developers, everyone gets the exact feedback they need,<br className="kma-br" /> in a format they can act on.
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
