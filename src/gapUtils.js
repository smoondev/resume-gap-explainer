// Date and time helper functions

// Counts full months between two dates; returns 0 if either is missing or end is before start.
export function monthsBetween(start, end) {
  if (!start || !end) return 0;
  const [sy, sm] = start.split("-").map(Number);
  const [ey, em] = end.split("-").map(Number);
  return Math.max(0, (ey - sy) * 12 + (em - sm));
}

// Turns a number of months into a readable phrase like "3 months" or "1 year 2 months".
export function formatDuration(months) {
  if (months <= 0) return "";
  if (months < 12) return `${months} month${months > 1 ? "s" : ""}`;
  const years = Math.floor(months / 12);
  const rem = months % 12;
  return `${years} year${years > 1 ? "s" : ""}${rem > 0 ? ` ${rem} month${rem > 1 ? "s" : ""}` : ""}`;
}

// Converts a date like "2022-03" into something readable like "Mar 2022".
export function formatMonthLabel(ym) {
  if (!ym) return "";
  const [year, month] = ym.split("-").map(Number);
  return new Date(year, month - 1).toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

// Checks that the selected date range makes sense — the end date must be at least 1 month after the start.
export function isValidRange(start, end) {
  return monthsBetween(start, end) >= 1;
}

// Assembles the prompt sent to Claude using the user's form inputs.
export function buildPrompt({ start, end, months, context, details, tone, useCase }) {
  const duration = formatDuration(months);
  const startLabel = formatMonthLabel(start);
  const endLabel = formatMonthLabel(end);

  return `You are an expert career coach helping someone explain an employment gap confidently and authentically.

Gap details:
- Period: ${startLabel} to ${endLabel} (${duration})
- Reason: ${context}
- Additional context from user: ${details.trim() || "None provided"}
- Desired tone: ${tone}
- Intended use: ${useCase}

Generate exactly 3 distinct ways to explain this gap. Each should be:
- Genuine and non-apologetic
- Forward-looking (emphasising growth, skills, or readiness)
- Tailored to the ${useCase} context
- Consistent with the ${tone} tone

Make each version meaningfully different in framing and emphasis, not just minor rewrites of the same angle.

Respond ONLY with a valid JSON array. No preamble, no markdown, no backticks.
Format:
[
  { "title": "3–5 word label", "body": "2–4 sentence explanation.", "angle": "one-word framing angle e.g. Growth / Resilience / Pivot" },
  { "title": "3–5 word label", "body": "2–4 sentence explanation.", "angle": "one-word framing angle" },
  { "title": "3–5 word label", "body": "2–4 sentence explanation.", "angle": "one-word framing angle" }
]`;
}

// Parses Claude's response text into the 3 result objects, stripping any stray formatting.
export function parseResults(raw) {
  const cleaned = raw.replace(/```json|```/g, "").trim();
  const parsed = JSON.parse(cleaned);
  if (!Array.isArray(parsed) || parsed.length === 0) throw new Error("Unexpected response shape");
  return parsed;
}
