"use client";

import React from "react";
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Minus,
  Trophy,
  Layers,
  MousePointerClick,
  Palette,
  Type,
  Accessibility,
  ShieldAlert,
  TrendingDown,
  Compass,
  Inbox,
  LayoutGrid,
  Loader2,
  AlignLeft,
  BadgeCheck,
  Sparkles,
  Lightbulb,
} from "lucide-react";

const STATUS_META = {
  good: { color: "var(--teal)", Icon: CheckCircle2, label: "Good", rank: 0 },
  warn: { color: "var(--yellow)", Icon: AlertTriangle, label: "Attention", rank: 1 },
  bad: { color: "var(--kick)", Icon: XCircle, label: "Critical", rank: 2 },
};

const ICON_MAP = {
  onboarding: Layers,
  cta: MousePointerClick,
  contrast: Palette,
  typography: Type,
  accessibility: Accessibility,
  permissions: ShieldAlert,
  conversion: TrendingDown,
  navigation: Compass,
  empty_states: Inbox,
  consistency: LayoutGrid,
  loading: Loader2,
  copy: AlignLeft,
  trust: BadgeCheck,
};

const LENS_MAP = {
  cta: "UI", contrast: "UI", typography: "UI", consistency: "UI",
  onboarding: "UX", navigation: "UX", empty_states: "UX", loading: "UX", copy: "UX",
  accessibility: "Accessibility",
  permissions: "Product", conversion: "Product", trust: "Product",
};
const LENS_ORDER = ["UI", "UX", "Accessibility", "Product"];

const SCORE_COLOR = (score) => (score >= 75 ? "var(--teal)" : score >= 50 ? "var(--yellow)" : "var(--kick)");

function findingsByKey(scan) {
  const map = {};
  const findings = scan?.result_json?.findings || [];
  for (const f of findings) map[f.key] = f;
  return map;
}

function lensSummaryFor(findings) {
  return LENS_ORDER.map((lens) => {
    const items = findings.filter((f) => LENS_MAP[f.key] === lens);
    if (items.length === 0) return { lens, total: 0 };
    const badCount = items.filter((f) => f.status === "bad").length;
    const warnCount = items.filter((f) => f.status === "warn").length;
    // A simple "lens score": good=2, warn=1, bad=0 points, averaged.
    const points = items.reduce((sum, f) => sum + (f.status === "good" ? 2 : f.status === "warn" ? 1 : 0), 0);
    const avg = points / (items.length * 2);
    return { lens, total: items.length, badCount, warnCount, avg };
  });
}

function buildVerdict(a, b, lensA, lensB) {
  const delta = b.health_score - a.health_score;
  const stronger = delta === 0 ? null : delta > 0 ? b : a;
  const weaker = delta === 0 ? null : delta > 0 ? a : b;

  let text = "";
  if (!stronger) {
    text = `${a.app_name} and ${b.app_name} are tied on overall score (${a.health_score}).`;
  } else {
    text = `${stronger.app_name} leads ${weaker.app_name} by ${Math.abs(delta)} points on overall score (${stronger.health_score} / ${weaker.health_score}).`;
  }

  // Hangi mercekte kim daha iyi
  const lensNotes = [];
  LENS_ORDER.forEach((lens, i) => {
    const la = lensA[i];
    const lb = lensB[i];
    if (!la?.total || !lb?.total) return;
    if (la.avg > lb.avg + 0.15) lensNotes.push(`${a.app_name} is stronger on ${lens}`);
    else if (lb.avg > la.avg + 0.15) lensNotes.push(`${b.app_name} is stronger on ${lens}`);
  });

  return { text, lensNotes };
}

function FindingCompareBlock({ f, appName }) {
  if (!f) {
    return (
      <div className="fc-missing">
        <Minus size={14} /> No data
      </div>
    );
  }
  const meta = STATUS_META[f.status];
  const Icon = meta.Icon;
  return (
    <div className="fc-block" style={{ borderLeftColor: meta.color }}>
      <div className="fc-status" style={{ color: meta.color }}>
        <Icon size={13} />
        {meta.label}
      </div>
      <p className="fc-text">{f.finding}</p>
      {f.status !== "good" && (
        <div className="fc-suggestion">
          <Lightbulb size={11} color="var(--yellow)" />
          <span>{f.suggestion}</span>
        </div>
      )}
    </div>
  );
}

const A11Y_CHECKS = [
  ["touch_targets", "Touch targets"],
  ["text_size", "Text size"],
  ["contrast", "Color contrast"],
  ["color_only", "Color-only meaning"],
  ["labels", "Labels & hints"],
];
const A11Y_STATUS = {
  good: { ...STATUS_META.good, label: "Looks fine" },
  warn: { ...STATUS_META.warn, label: "Needs attention" },
  bad: { ...STATUS_META.bad, label: "Problem" },
  unknown: { color: "var(--muted)", Icon: Minus, label: "Can't tell from screenshots" },
};

function a11yByCheck(scan) {
  const map = {};
  const list = scan?.result_json?.accessibilityChecks;
  for (const c of Array.isArray(list) ? list : []) if (c?.check) map[c.check] = c;
  return map;
}

function A11yBlock({ c }) {
  if (!c) {
    return (
      <div className="fc-missing">
        <Minus size={14} /> Not assessed in this report
      </div>
    );
  }
  const meta = A11Y_STATUS[c.status] || A11Y_STATUS.unknown;
  const Icon = meta.Icon;
  return (
    <div className="fc-block" style={{ borderLeftColor: meta.color }}>
      <div className="fc-status" style={{ color: meta.color }}>
        <Icon size={13} />
        {meta.label}
      </div>
      {c.note && <p className="fc-text">{c.note}</p>}
      {c.suggestion && (
        <div className="fc-suggestion">
          <Lightbulb size={11} color="var(--yellow)" />
          <span>{c.suggestion}</span>
        </div>
      )}
    </div>
  );
}

export default function CompareView({ scans, onBack }) {
  const [a, b] = scans;
  const findingsAMap = findingsByKey(a);
  const findingsBMap = findingsByKey(b);
  const findingsAList = a?.result_json?.findings || [];
  const findingsBList = b?.result_json?.findings || [];
  const allKeys = Array.from(new Set([...Object.keys(findingsAMap), ...Object.keys(findingsBMap)]));

  const delta = (b?.health_score ?? 0) - (a?.health_score ?? 0);

  const lensA = lensSummaryFor(findingsAList);
  const lensB = lensSummaryFor(findingsBList);
  const verdict = buildVerdict(a, b, lensA, lensB);

  const a11yA = a11yByCheck(a);
  const a11yB = a11yByCheck(b);
  const reviewA = a?.result_json?.reviewSummary;
  const reviewB = b?.result_json?.reviewSummary;

  return (
    <div className="cmp-root">
      <style>{`
        .cmp-root {
          --font-display: var(--font-inter), sans-serif;
          --font-body: var(--font-inter), sans-serif;
          --font-mono: var(--font-inter), sans-serif;

          background: var(--ink);
          color: var(--chalk);
          font-family: var(--font-body);
          min-height: 100%;
          border-radius: 8px;
          padding: 32px 32px;
        }
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');

        /* Same headline as the other Console pages (Reports, Compare Apps): 48px title, 15px subtitle, then the back pill. */
        .cmp-head { text-align: left; margin-bottom: 50px; display: flex; flex-direction: column; gap: 8px; }
        .cmp-title { margin: 0; font-family: Helvetica, Arial, sans-serif; font-size: 48px; line-height: 52px; font-weight: 700; letter-spacing: -1.44px; color: var(--chalk); overflow-wrap: anywhere; }
        .cmp-sub { margin: 0; font-size: 15px; line-height: 32px; letter-spacing: -0.2px; font-weight: 400; color: var(--muted); }
        .back-btn {
          display: flex; align-items: center; justify-content: center; gap: 24px; width: 211px; max-width: 100%; height: 58px; box-sizing: border-box;
          margin-bottom: 50px; padding: 0 16px; background: var(--glass-bg, var(--ink-2)); border: 1px solid var(--glass-border, var(--ink-3));
          border-radius: 114px; font-family: inherit; font-size: 15px; letter-spacing: -0.2px; color: var(--chalk); cursor: pointer;
          backdrop-filter: blur(15px); -webkit-backdrop-filter: blur(15px); transition: border-color 0.15s ease;
        }
        .back-btn:hover { border-color: var(--brand); }
        .back-btn:focus { outline: none; }
        .back-btn:focus-visible { outline: 2px solid var(--brand); outline-offset: 2px; }
        .cmp-back-arrow {
          width: 14px; height: 14px; flex-shrink: 0; background: currentColor; transform: rotate(45deg);
          -webkit-mask: url(/console/back-arrow.svg) center / 11.4px 11.4px no-repeat; mask: url(/console/back-arrow.svg) center / 11.4px 11.4px no-repeat;
        }
        /* In the Console, on wide screens the Back pill sits in the top-right row, just left of the bell (the bell and the
           theme switch are 58px circles 20px apart, so 156px from the right edge). Narrower than that it stays under the headline. */
        @media (min-width: 1251px) {
          .kma-console .cmp-root { position: relative; }
          .kma-console .cmp-root > .back-btn { position: absolute; top: 0; right: 156px; margin-bottom: 0; }
        }
        @media (max-width: 900px) { .cmp-title { font-size: 34px; line-height: 40px; letter-spacing: -1px; } .cmp-head, .back-btn { margin-bottom: 32px; } }

        .cmp-score-grid { display: grid; grid-template-columns: 1fr auto 1fr; gap: 16px; align-items: center; margin-bottom: 16px; }
        .cmp-score-card { background: var(--ink-2); border: 1px solid var(--ink-3); border-radius: 8px; padding: 24px; text-align: center; }
        .cmp-score-name { font-size: 14px; color: var(--muted); margin-bottom: 4px; }
        .cmp-score-date { font-size: 11px; color: var(--muted); font-family: var(--font-mono); margin-bottom: 12px; }
        .cmp-score-value { font-family: var(--font-display); font-size: 48px; font-weight: 500; letter-spacing: -0.02em; }
        .cmp-delta { text-align: center; font-family: var(--font-mono); }
        .cmp-delta-value { font-size: 20px; font-weight: 700; }
        .cmp-delta-label { font-size: 11px; color: var(--muted); letter-spacing: 0.08em; }

        .verdict-panel {
          background: var(--ink-2); border: 1px solid var(--ink-3); border-radius: 8px;
          padding: 16px 16px; margin-bottom: 24px; display: flex; gap: 12px;
        }
        .verdict-icon { flex-shrink: 0; }
        .verdict-text { font-size: 14px; line-height: 1.6; }
        .verdict-notes { margin-top: 8px; display: flex; flex-direction: column; gap: 4px; }
        .verdict-note { font-size: 12px; color: var(--muted); }

        .cmp-section-title {
          font-family: var(--font-mono); font-size: 11px; letter-spacing: 0.1em;
          color: var(--muted); margin: 24px 0 12px;
        }

        .lens-cmp-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; }
        .lens-cmp-card { background: var(--ink-2); border: 1px solid var(--ink-3); border-radius: 8px; padding: 16px 16px; }
        .lens-cmp-name { font-size: 12px; font-weight: 700; margin-bottom: 12px; }
        .lens-cmp-row { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
        .lens-cmp-label { font-size: 11px; color: var(--muted); width: 70px; flex-shrink: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .lens-cmp-bar { flex: 1; height: 6px; border-radius: 4px; background: var(--ink-3); overflow: hidden; }
        .lens-cmp-fill { height: 100%; }

        .fc-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 16px; }
        .fc-cat-header { display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 700; margin-bottom: 8px; grid-column: 1 / -1; }
        .fc-block {
          background: var(--ink-2); border: 1px solid var(--ink-3); border-left: 3px solid var(--ink-3);
          border-radius: 8px; padding: 12px 16px;
        }
        .fc-status { display: flex; align-items: center; gap: 4px; font-family: var(--font-mono); font-size: 11px; margin-bottom: 8px; }
        .fc-text { font-size: 12px; color: var(--chalk); line-height: 1.5; margin: 0; }
        .fc-suggestion { display: flex; gap: 8px; margin-top: 8px; background: var(--ink-3); border-radius: 4px; padding: 8px 8px; font-size: 12px; color: var(--muted); }
        .fc-missing {
          display: flex; align-items: center; gap: 8px; color: var(--muted); font-size: 12px;
          background: var(--ink-2); border: 1px dashed var(--ink-3); border-radius: 8px; padding: 12px 16px;
        }

        .review-cmp-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .review-cmp-card { background: var(--ink-2); border: 1px solid var(--ink-3); border-radius: 8px; padding: 16px 16px; }
        .review-cmp-app { font-size: 14px; font-weight: 700; margin-bottom: 12px; }
        .review-cmp-stat { display: flex; align-items: baseline; gap: 8px; margin-bottom: 12px; }
        .review-cmp-num { font-family: var(--font-display); font-size: 24px; font-weight: 700; }
        .review-cmp-complaint { display: flex; align-items: center; gap: 8px; font-size: 12px; margin-bottom: 8px; }
        .review-cmp-complaint-label { flex: 1; color: var(--muted); }

        @media (max-width: 640px) {
          .cmp-score-grid { grid-template-columns: 1fr; }
          .cmp-delta { padding: 8px 0; }
          .fc-grid { grid-template-columns: 1fr; }
          .fc-cat-header { grid-column: 1; }
          .review-cmp-grid { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="cmp-head">
        <h1 className="cmp-title">Comparison</h1>
        <p className="cmp-sub">{a.app_name} vs {b.app_name}: a head-to-head benchmark of your two reports.</p>
      </div>
      <button className="back-btn" onClick={onBack}>
        <span className="cmp-back-arrow" aria-hidden="true" />
        Back
      </button>

      <div className="cmp-score-grid">
        <div className="cmp-score-card">
          <div className="cmp-score-name">{a.app_name}</div>
          <div className="cmp-score-date">{new Date(a.created_at).toLocaleDateString("en-US")}</div>
          <div className="cmp-score-value" style={{ color: SCORE_COLOR(a.health_score) }}>
            {a.health_score}
          </div>
        </div>

        <div className="cmp-delta">
          <div className="cmp-delta-value" style={{ color: delta >= 0 ? "var(--teal)" : "var(--kick)" }}>
            {delta >= 0 ? "+" : ""}
            {delta}
          </div>
          <div className="cmp-delta-label">DIFF</div>
        </div>

        <div className="cmp-score-card">
          <div className="cmp-score-name">{b.app_name}</div>
          <div className="cmp-score-date">{new Date(b.created_at).toLocaleDateString("en-US")}</div>
          <div className="cmp-score-value" style={{ color: SCORE_COLOR(b.health_score) }}>
            {b.health_score}
          </div>
        </div>
      </div>

      <div className="verdict-panel">
        <Trophy size={20} color="var(--yellow)" className="verdict-icon" />
        <div>
          <div className="verdict-text">{verdict.text}</div>
          {verdict.lensNotes.length > 0 && (
            <div className="verdict-notes">
              {verdict.lensNotes.map((n, i) => (
                <div className="verdict-note" key={i}>• {n}</div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Lens comparison */}
      <div className="cmp-section-title">LENS COMPARISON</div>
      <div className="lens-cmp-grid">
        {LENS_ORDER.map((lens, i) => {
          const la = lensA[i];
          const lb = lensB[i];
          if (!la?.total && !lb?.total) return null;
          return (
            <div className="lens-cmp-card" key={lens}>
              <div className="lens-cmp-name">{lens}</div>
              <div className="lens-cmp-row">
                <span className="lens-cmp-label">{a.app_name}</span>
                <div className="lens-cmp-bar">
                  {la?.total ? <div className="lens-cmp-fill" style={{ width: `${la.avg * 100}%`, background: SCORE_COLOR(la.avg * 100) }} /> : null}
                </div>
              </div>
              <div className="lens-cmp-row">
                <span className="lens-cmp-label">{b.app_name}</span>
                <div className="lens-cmp-bar">
                  {lb?.total ? <div className="lens-cmp-fill" style={{ width: `${lb.avg * 100}%`, background: SCORE_COLOR(lb.avg * 100) }} /> : null}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Accessibility checklist comparison (only when either report has one) */}
      {(a11yA && Object.keys(a11yA).length > 0) || (a11yB && Object.keys(a11yB).length > 0) ? (
        <>
          <div className="cmp-section-title">ACCESSIBILITY CHECKLIST COMPARISON</div>
          <div data-testid="compare-accessibility">
            {A11Y_CHECKS.filter(([k]) => a11yA[k] || a11yB[k]).map(([k, label]) => (
              <div key={k} style={{ marginBottom: 18 }}>
                <div className="fc-cat-header">
                  <Accessibility size={15} color="var(--muted)" />
                  {label}
                </div>
                <div className="fc-grid">
                  <A11yBlock c={a11yA[k]} />
                  <A11yBlock c={a11yB[k]} />
                </div>
              </div>
            ))}
            <p className="fc-text" style={{ color: "var(--muted)" }}>
              Visual estimates from screenshots, not an audit.
            </p>
          </div>
        </>
      ) : null}

      {/* Detailed finding comparison */}
      {allKeys.length > 0 && (
        <>
          <div className="cmp-section-title">DETAILED FINDING-BY-FINDING COMPARISON</div>
          {allKeys.map((key) => {
            const fa = findingsAMap[key];
            const fb = findingsBMap[key];
            const Icon = ICON_MAP[key] || Sparkles;
            const title = fa?.title || fb?.title || key;
            return (
              <div key={key} style={{ marginBottom: 18 }}>
                <div className="fc-cat-header">
                  <Icon size={15} color="var(--muted)" />
                  {title}
                </div>
                <div className="fc-grid">
                  <FindingCompareBlock f={fa} appName={a.app_name} />
                  <FindingCompareBlock f={fb} appName={b.app_name} />
                </div>
              </div>
            );
          })}
        </>
      )}

      {/* Review analysis comparison */}
      {(reviewA || reviewB) && (
        <>
          <div className="cmp-section-title">APP STORE REVIEW COMPARISON</div>
          <div className="review-cmp-grid">
            {[{ scan: a, review: reviewA }, { scan: b, review: reviewB }].map(({ scan, review }, i) => (
              <div className="review-cmp-card" key={i}>
                <div className="review-cmp-app">{scan.app_name}</div>
                {review ? (
                  <>
                    <div className="review-cmp-stat">
                      <span className="review-cmp-num">★ {review.avgRating}</span>
                      <span style={{ fontSize: 11.5, color: "var(--muted)" }}>{review.totalReviews} reviews</span>
                    </div>
                    {(review.topComplaints || []).slice(0, 4).map((c) => (
                      <div className="review-cmp-complaint" key={c.label}>
                        <span className="review-cmp-complaint-label">{c.label}</span>
                        <span style={{ fontFamily: "var(--font-mono)", color: "var(--muted)" }}>%{c.pct}</span>
                      </div>
                    ))}
                  </>
                ) : (
                  <div style={{ fontSize: 12.5, color: "var(--muted)" }}>No review data</div>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
