// The accessibility checks the analysis judges from screenshots, in display order. One list feeds the
// prompts, the validation, the report panel, the Checklist task titles and the Compare page, so a check
// is added here once. `ask` is the one-line instruction the model gets; `standard` is a typical reference.
export const ACCESSIBILITY_CHECKS = [
  { key: "touch_targets", label: "Touch targets", ask: "buttons and icons have a big enough tap area", standard: "WCAG 2.5.8 / Apple HIG 44pt / Material 48dp" },
  { key: "text_size", label: "Text size", ask: "body and secondary text is large enough to read", standard: "Apple HIG / Material type scale" },
  { key: "contrast", label: "Color contrast", ask: "text against its background", standard: "WCAG 1.4.3" },
  { key: "color_only", label: "Color-only meaning", ask: "information (errors, status, selection) carried by color alone, with no icon or text", standard: "WCAG 1.4.1" },
  { key: "color_blind", label: "Color-blind safety", ask: "red/green or other hard-to-tell color pairs used to separate states or categories", standard: "WCAG 1.4.1 / 1.4.11" },
  { key: "labels", label: "Labels & hints", ask: "icon-only buttons and form fields have a visible label or hint", standard: "WCAG 2.5.3 / 3.3.2" },
  { key: "hierarchy", label: "Visual hierarchy", ask: "the main content and primary action stand out, and headings are clearly different from body text", standard: "WCAG 1.3.1 / 2.4.6" },
  { key: "text_spacing", label: "Line spacing & length", ask: "line height is comfortable and paragraphs or line lengths are not dense or very long", standard: "WCAG 1.4.12" },
  { key: "error_visibility", label: "Error & feedback visibility", ask: "error, validation and status messages are easy to notice (use unknown if none are visible)", standard: "WCAG 3.3.1" },
];

export const A11Y_KEYS = ACCESSIBILITY_CHECKS.map((c) => c.key);
export const A11Y_LABEL = Object.fromEntries(ACCESSIBILITY_CHECKS.map((c) => [c.key, c.label]));

// The lines every prompt that asks for accessibilityChecks shares.
export const A11Y_SCHEMA_LINE = `{ "check": "<${A11Y_KEYS.join("|")}>", "status": "<good|warn|bad|unknown>", "note": "<one sentence on what you see>", "suggestion": "<only for warn/bad: one concrete fix, one sentence; otherwise empty>", "standard": "<e.g. 'WCAG 1.4.3'>" }`;
export const A11Y_GUIDE = ACCESSIBILITY_CHECKS.map((c) => `  - ${c.key}: ${c.ask}`).join("\n");
