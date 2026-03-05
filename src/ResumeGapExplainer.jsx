import { useState } from "react";
import { IoBriefcaseOutline, IoCalendarOutline, IoCheckmarkCircle, IoCopyOutline, IoAlertCircleOutline, IoSparklesOutline, IoReloadOutline } from "react-icons/io5";
import { monthsBetween, formatDuration, formatMonthLabel, isValidRange, buildPrompt, parseResults } from "./gapUtils.js";

// Data
const GAP_REASONS = ["Caregiving (child, parent, family member)", "Health / Medical Recovery", "Layoff / Company Closure", "Career Pivot / Retraining", "Travel / Personal Development", "Burnout / Mental Health", "Relocation", "Pursuing Education", "Other / Prefer not to say"];
const TONES = ["Professional", "Warm & Personal", "Concise"];
const USE_CASES = ["Interview", "Cover Letter", "LinkedIn"];

// Sub components───────────────────────────────────────

function ChipGroup({ options, value, onChange }) {
  return (
    <div className="flex gap-2">
      {options.map((o) => (
        <button key={o} type="button" onClick={() => onChange(o)} className={`flex-1 py-2.5 rounded-xl text-[13px] font-semibold border transition-all duration-150 cursor-pointer text-center ${value === o ? "bg-stone-900 text-white border-stone-900" : "bg-white text-stone-500 border-stone-200 hover:border-stone-400"}`}>
          {o}
        </button>
      ))}
    </div>
  );
}

function Spinner() {
  return (
    <div className="flex flex-col items-center justify-center py-12 gap-3">
      <div className="w-8 h-8 border-[3px] border-stone-200 border-t-stone-700 rounded-full animate-spin" />
      <p className="text-sm text-stone-400 font-medium">Generating your explanations…</p>
    </div>
  );
}

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return copied ? (
    <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
      <IoCheckmarkCircle size={14} /> Copied
    </span>
  ) : (
    <button type="button" onClick={handleCopy} className="flex items-center gap-1.5 text-xs font-semibold text-stone-400 hover:text-stone-700 transition-colors cursor-pointer">
      <IoCopyOutline size={13} /> Copy
    </button>
  );
}

function ResultCard({ result, index }) {
  const accent = cardAccents[index % cardAccents.length];

  return (
    <div className={`rounded-2xl border border-stone-200 overflow-hidden shadow-sm transition-all duration-300 ${accent.border} ${accent.bg}`} style={{ animationDelay: `${index * 80}ms` }}>
      <div className="p-6">
        <div className="flex items-start justify-between gap-3 mb-3">
          <span className="font-display text-3xl font-black text-stone-200 leading-none select-none">0{index + 1}</span>
          <span className={`text-[11px] font-bold tracking-[0.1em] uppercase px-2.5 py-1 rounded-full ${accent.badge}`}>{result.angle}</span>
        </div>

        <h3 className="font-display text-lg font-bold text-stone-800 mb-2 leading-snug">{result.title}</h3>
        <p className="text-stone-600 text-[14.5px] leading-[1.75]">{result.body}</p>

        <div className="flex items-center justify-end mt-4 pt-4 border-t border-stone-100">
          <CopyButton text={result.body} />
        </div>
      </div>
    </div>
  );
}

// Main Component
export default function ResumeGapExplainer() {
  // Form state
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState(GAP_REASONS[0]);
  const [details, setDetails] = useState("");
  const [tone, setTone] = useState(TONES[0]);
  const [useCase, setUseCase] = useState(USE_CASES[0]);

  // Result state
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Derived
  const months = monthsBetween(startDate, endDate);
  const duration = formatDuration(months);
  const canSubmit = isValidRange(startDate, endDate) && !loading;

  // Anthropic API call
  const handleGenerate = async () => {
    if (!canSubmit) return;
    setError("");
    setResults([]);
    setLoading(true);

    const prompt = buildPrompt({
      start: startDate,
      end: endDate,
      months,
      context: reason,
      details,
      tone,
      useCase
    });

    try {
      const res = await fetch("/api/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 1200,
          messages: [{ role: "user", content: prompt }]
        })
      });

      const data = await res.json();
      const raw = data.content.map((b) => b.text || "").join("");
      const parsed = parseResults(raw);
      setResults(parsed);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setResults([]);
    setError("");
    setStartDate("");
    setEndDate("");
    setDetails("");
    setReason(GAP_REASONS[0]);
    setTone(TONES[0]);
    setUseCase(USE_CASES[0]);
  };

  return (
    <div className="min-h-screen bg-stone-50 px-4 py-14 font-body">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <header className="mb-10">
          <span className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.15em] uppercase text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full mb-5">
            <IoBriefcaseOutline size={12} />
            Career Tool
          </span>
          <h1 className="font-display text-5xl font-black text-stone-900 leading-[1.05] tracking-tight mb-4">
            Resume Gap
            <span className="italic text-stone-400"> Explainer.</span>
          </h1>
          <p className="text-stone-500 text-[15px] leading-relaxed">Turn your employment gap into a confident, well-framed narrative. Get three AI-generated explanations — ready for interviews, cover letters, or LinkedIn.</p>
        </header>

        {/* Form */}
        <div className="bg-white border border-stone-200 rounded-2xl p-7 shadow-sm">
          <h2 className="font-display text-lg font-bold text-stone-800 mb-5">Tell us about your gap</h2>

          {/* Date range */}
          <div className="grid grid-cols-2 gap-4 mb-5">
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold tracking-[0.1em] uppercase text-stone-400">
                <IoCalendarOutline className="inline mr-1" />
                Gap Start
              </label>
              <input type="month" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 text-sm text-stone-800 outline-none transition focus:border-stone-700 focus:ring-2 focus:ring-stone-700/10 placeholder:text-stone-300" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold tracking-[0.1em] uppercase text-stone-400">
                <IoCalendarOutline className="inline mr-1" />
                Gap End
              </label>
              <input type="month" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 text-sm text-stone-800 outline-none transition focus:border-stone-700 focus:ring-2 focus:ring-stone-700/10 placeholder:text-stone-300" />
            </div>
          </div>

          {/* Duration pill */}
          {months > 0 && (
            <div className="flex items-center gap-2.5 bg-stone-100 border border-stone-200 rounded-xl px-4 py-2.5 mt-1 mb-5">
              <IoCalendarOutline className="text-stone-400 text-base" />
              <span className="text-xs text-stone-500">
                {formatMonthLabel(startDate)} → {formatMonthLabel(endDate)}
              </span>
              <span className="text-sm font-bold text-stone-800 ml-auto">{duration}</span>
            </div>
          )}

          {/* Reason */}
          <div className="flex flex-col gap-1.5 mb-5">
            <label className="text-[11px] font-bold tracking-[0.1em] uppercase text-stone-400">Reason for Gap</label>
            <div className="relative">
              <select value={reason} onChange={(e) => setReason(e.target.value)} className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 text-sm text-stone-800 outline-none transition focus:border-stone-700 focus:ring-2 focus:ring-stone-700/10 appearance-none cursor-pointer">
                {GAP_REASONS.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 text-xs">▾</span>
            </div>
          </div>

          {/* Extra details */}
          <div className="flex flex-col gap-1.5 mb-5">
            <label className="text-[11px] font-bold tracking-[0.1em] uppercase text-stone-400">
              Additional Context
              <span className="ml-1 normal-case tracking-normal font-normal text-stone-300">(optional)</span>
            </label>
            <textarea rows={3} value={details} onChange={(e) => setDetails(e.target.value)} placeholder="e.g. I cared for my mother after her surgery, completed an online project management certificate during this time…" className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 text-sm text-stone-800 outline-none transition focus:border-stone-700 focus:ring-2 focus:ring-stone-700/10 placeholder:text-stone-300 resize-none leading-relaxed" />
            <p className="text-[12px] text-stone-400 mt-1">More context = more personalised results.</p>
          </div>

          {/* Tone */}
          <div className="flex flex-col gap-1.5 mb-5">
            <label className="text-[11px] font-bold tracking-[0.1em] uppercase text-stone-400">Tone</label>
            <ChipGroup options={TONES} value={tone} onChange={setTone} />
          </div>

          {/* Use case */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-bold tracking-[0.1em] uppercase text-stone-400">Intended Use</label>
            <ChipGroup options={USE_CASES} value={useCase} onChange={setUseCase} />
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3 mt-4">
              <IoAlertCircleOutline className="text-red-400 text-base flex-shrink-0" />
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          {/* Submit */}
          <button type="button" onClick={handleGenerate} disabled={!canSubmit} className={`w-full mt-6 py-4 rounded-xl font-display font-bold text-base tracking-tight transition-all duration-200 ${canSubmit ? "bg-stone-900 text-white hover:bg-stone-800 active:scale-[0.99] cursor-pointer" : "bg-stone-200 text-stone-400 cursor-not-allowed"}`}>
            {loading ? (
              "Generating…"
            ) : (
              <span className="flex items-center justify-center gap-2">
                <IoSparklesOutline size={16} />
                Generate My Explanations
              </span>
            )}
          </button>
        </div>

        {/* Results */}
        {loading && <Spinner />}

        {results.length > 0 && (
          <>
            {/* Divider */}
            <div className="flex items-center gap-3 my-8">
              <div className="flex-1 h-px bg-stone-200" />
              <span className="text-[11px] font-bold tracking-[0.12em] uppercase text-stone-400 whitespace-nowrap">3 ways to frame your gap</span>
              <div className="flex-1 h-px bg-stone-200" />
            </div>

            {/* Cards */}
            <div className="flex flex-col gap-4">
              {results.map((r, i) => (
                <ResultCard key={i} result={r} index={i} />
              ))}
            </div>

            {/* Disclaimer + reset */}
            <div className="mt-8 flex flex-col items-center gap-4">
              <p className="text-[12px] text-stone-400 text-center max-w-md leading-relaxed">These are starting points — personalise them with your own voice and specific details for the best results.</p>
              <button type="button" onClick={handleReset} className="flex items-center gap-2 text-sm font-semibold text-stone-400 hover:text-stone-700 transition-colors cursor-pointer">
                <IoReloadOutline size={14} /> Start Over
              </button>
            </div>
          </>
        )}
        {/* Footer */}
        <div class="mt-5 text-center text-sm text-stone-400">
          Made by{" "}
          <a href="https://www.smoondev.com" target="_blank" class="underline hover:text-stone-600 transition-colors">
            smoondev
          </a>
        </div>
      </div>
    </div>
  );
}
