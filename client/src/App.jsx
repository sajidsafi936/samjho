import { useEffect, useMemo, useRef, useState } from "react";
import { EXAMPLES } from "./examples.js";
import "./App.css";

const LANGUAGES = [
  { id: "en", label: "English", native: "English" },
  { id: "ur", label: "Urdu", native: "اردو" },
  { id: "ps", label: "Pashto", native: "پښتو" },
];

function isRtlLanguage(language) {
  return language === "ur" || language === "ps";
}

function parseExplanation(data) {
  if (!data || typeof data !== "object") return null;

  const asList = (value) => {
    if (Array.isArray(value)) {
      return value
        .map((item) => (item == null ? "" : String(item).trim()))
        .filter(Boolean);
    }
    if (typeof value === "string" && value.trim()) return [value.trim()];
    return [];
  };

  const result = {
    summary: typeof data.summary === "string" ? data.summary.trim() : "",
    whatItMeans:
      typeof data.whatItMeans === "string" ? data.whatItMeans.trim() : "",
    nextSteps: asList(data.nextSteps),
    deadlinesAndAmounts: asList(data.deadlinesAndAmounts),
    warnings: asList(data.warnings),
  };

  if (!result.summary && !result.whatItMeans && result.nextSteps.length === 0) {
    return null;
  }

  return result;
}

const COPY = {
  en: {
    eyebrow: "Document explainer",
    title: "Paste a confusing document. We’ll explain it simply.",
    subtitle:
      "Bills, notices, letters, and forms — Samjho turns them into a clear summary, what it means for you, and what to do next.",
    pasteLabel: "Document text",
    placeholder:
      "Paste the letter, bill, notice, or form text here. You can copy from an email or type the important parts.",
    languageLabel: "Explain in",
    explain: "Explain",
    explaining: "Explaining…",
    examplesLabel: "Try an example",
    emptyTitle: "Your explanation will appear here",
    emptyBody:
      "Paste a document, choose a language, and tap Explain. We’ll break it into simple cards you can actually use.",
    summary: "Summary",
    meaning: "What it means for me",
    next: "What I need to do next",
    highlights: "Deadlines or amounts mentioned",
    warnings: "Warnings or things to be careful about",
    noneFound: "None mentioned in this document.",
    copyExplanation: "Copy explanation",
    copied: "Copied!",
    clear: "Clear",
    copyFailed: "Could not copy",
    disclaimer:
      "Samjho is a helper, not a lawyer, bank, or government office. Double-check important dates and amounts on the original document.",
  },
  ur: {
    eyebrow: "دستاویز کی وضاحت",
    title: "الجھا ہوا کاغذ پیسٹ کریں۔ ہم آسان زبان میں سمجھا دیں گے۔",
    subtitle:
      "بل، نوٹس، خط یا فارم — سمجھو اسے خلاصہ، آپ کے لیے مطلب، اور اگلے قدم میں بدل دیتا ہے۔",
    pasteLabel: "دستاویز کا متن",
    placeholder:
      "خط، بل، نوٹس یا فارم یہاں پیسٹ کریں۔ ای میل سے نقل کر سکتے ہیں یا اہم حصے لکھ سکتے ہیں۔",
    languageLabel: "وضاحت کی زبان",
    explain: "سمجھاؤ",
    explaining: "سمجھا رہے ہیں…",
    examplesLabel: "مثال آزمائیں",
    emptyTitle: "وضاحت یہاں دکھائی دے گی",
    emptyBody:
      "متن پیسٹ کریں، زبان چنیں، اور سمجھاؤ دبائیں۔ ہم اسے آسان کارڈز میں توڑ کر دکھائیں گے۔",
    summary: "خلاصہ",
    meaning: "میرے لیے اس کا مطلب",
    next: "مجھے اب کیا کرنا ہے",
    highlights: "آخری تاریخیں یا رقوم",
    warnings: "انتباہ یا احتیاط کی باتیں",
    noneFound: "اس دستاویز میں کچھ ذکر نہیں۔",
    copyExplanation: "وضاحت کاپی کریں",
    copied: "کاپی ہو گیا!",
    clear: "صاف کریں",
    copyFailed: "کاپی نہیں ہو سکی",
    disclaimer:
      "سمجھو مددگار ہے، وکیل یا سرکاری دفتر نہیں۔ اصل کاغذ پر تاریخیں اور رقم دوبارہ چیک کریں۔",
  },
  ps: {
    eyebrow: "د سند روښانه کول",
    title: "ګډوډ سند دلته کېږدئ. موږ به یې په ساده ژبه ووایو.",
    subtitle:
      "بل، نوټیس، لیک یا فورم — سمجهو یې په لنډیز، ستاسو لپاره معنی، او راتلونکو ګامونو بدلوي.",
    pasteLabel: "د سند متن",
    placeholder:
      "لیک، بل، نوټیس یا فورم دلته کېږدئ. له برېښنالیک نقل کولی شئ یا مهمې برخې ولیکئ.",
    languageLabel: "د تشریح ژبه",
    explain: "روښانه یې کړه",
    explaining: "روښانه کېږي…",
    examplesLabel: "یوه بېلګه وازموئ",
    emptyTitle: "تشریح به دلته ښکاره شي",
    emptyBody:
      "متن کېږدئ، ژبه وټاکئ، او روښانه یې کړه کېکاږئ. موږ به یې په ساده کارډونو وویشو.",
    summary: "لنډیز",
    meaning: "زما لپاره دا څه معنی لري",
    next: "زه باید وروسته څه وکړم",
    highlights: "نیټې یا پیسې",
    warnings: "خبرتیاوې او پاملرنه",
    noneFound: "په دې سند کې نه دي یاد شوي.",
    copyExplanation: "تشریح کاپي کړه",
    copied: "کاپي شو!",
    clear: "پاکه کړه",
    copyFailed: "کاپي نشو",
    disclaimer:
      "سمجهو مرستندوی دی، وکیل یا دولتي اداره نه ده. په اصلي سند کې نیټې او پیسې بیا وګورئ.",
  },
};

function ResultCard({ title, children, tone = "plain", index = 0 }) {
  return (
    <article
      className={`result-card tone-${tone}`}
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <h3>{title}</h3>
      {children}
    </article>
  );
}

export default function App() {
  const [text, setText] = useState("");
  const [language, setLanguage] = useState("en");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [copyStatus, setCopyStatus] = useState("");
  const copyTimerRef = useRef(null);

  const rtl = isRtlLanguage(language);
  const copy = COPY[language] || COPY.en;

  useEffect(() => {
    document.documentElement.lang = language === "en" ? "en" : language;
    document.documentElement.dir = rtl ? "rtl" : "ltr";
    document.title = "Samjho";
  }, [language, rtl]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const canExplain = useMemo(
    () => text.trim().length > 0 && !loading,
    [text, loading],
  );

  async function handleExplain(event) {
    event.preventDefault();
    if (!text.trim()) {
      setError(
        language === "ur"
          ? "پہلے دستاویز کا متن پیسٹ کریں۔"
          : language === "ps"
            ? "لومړی د سند متن کېږدئ."
            : "Please paste the document text first.",
      );
      return;
    }

    resetCopyStatus();
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const API_URL = import.meta.env.VITE_API_URL;
      const response = await fetch(`${API_URL}/api/explain`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: text.trim(), language }),
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          payload?.error ||
            "We could not explain this document right now. Please try again.",
        );
      }

      const parsed = parseExplanation(payload);
      if (!parsed) {
        throw new Error(
          "We got a reply, but it was hard to read. Please try explaining again.",
        );
      }

      setResult(parsed);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  function loadExample(example) {
    resetCopyStatus();
    setText(example.text);
    setError("");
    setResult(null);
  }

  function resetCopyStatus() {
    setCopyStatus("");
    if (copyTimerRef.current) {
      clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }
  }

  function showCopyStatus(status) {
    setCopyStatus(status);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => {
      setCopyStatus("");
      copyTimerRef.current = null;
    }, 2000);
  }

  async function handleCopy() {
    if (!result) return;

    const listText = (items) =>
      items.length > 0
        ? items.map((item) => `- ${item}`).join("\n")
        : copy.noneFound;
    const textToCopy = [
      `${copy.summary}\n${result.summary}`,
      `${copy.meaning}\n${result.whatItMeans}`,
      `${copy.next}\n${listText(result.nextSteps)}`,
      `${copy.highlights}\n${listText(result.deadlinesAndAmounts)}`,
      `${copy.warnings}\n${listText(result.warnings)}`,
    ].join("\n\n");

    try {
      if (!navigator.clipboard) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(textToCopy);
      showCopyStatus("copied");
    } catch {
      showCopyStatus("failed");
    }
  }

  function handleClear() {
    resetCopyStatus();
    setText("");
    setError("");
    setResult(null);
  }

  return (
    <div className="page">
      <header className="hero">
        <p className="brand" dir="ltr">
          <span className="brand-mark" aria-hidden="true">
            س
          </span>
          Samjho
        </p>
        <p className="eyebrow">{copy.eyebrow}</p>
        <h1>{copy.title}</h1>
        <p className="lede">{copy.subtitle}</p>
      </header>

      <main className="layout">
        <form className="panel input-panel" onSubmit={handleExplain}>
          <label className="field-label" htmlFor="document-text">
            {copy.pasteLabel}
          </label>
          <textarea
            id="document-text"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder={copy.placeholder}
            rows={11}
          />

          <div className="controls">
            <fieldset className="language-field">
              <legend>{copy.languageLabel}</legend>
              <div className="language-pills" role="radiogroup">
                {LANGUAGES.map((item) => (
                  <label
                    key={item.id}
                    className={language === item.id ? "pill active" : "pill"}
                  >
                    <input
                      type="radio"
                      name="language"
                      value={item.id}
                      checked={language === item.id}
                      onChange={() => setLanguage(item.id)}
                    />
                    {item.native !== item.label && (
                      <span className="pill-en">{item.label}</span>
                    )}
                    <span className="pill-native">{item.native}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <button className="explain-btn" type="submit" disabled={!canExplain}>
              {loading ? (
                <>
                  <span className="spinner" aria-hidden="true" />
                  {copy.explaining}
                </>
              ) : (
                copy.explain
              )}
            </button>
          </div>

          <div className="examples">
            <p>{copy.examplesLabel}</p>
            <div className="example-row">
              {EXAMPLES.map((example) => (
                <button
                  key={example.id}
                  type="button"
                  className="example-btn"
                  onClick={() => loadExample(example)}
                >
                  {example.label}
                </button>
              ))}
            </div>
          </div>
        </form>

        <section className="panel result-panel" aria-live="polite">
          {loading && (
            <div className="state loading-state">
              <span className="spinner large" aria-hidden="true" />
              <p>{copy.explaining}</p>
            </div>
          )}

          {!loading && error && (
            <div className="state error-state" role="alert">
              <p>{error}</p>
            </div>
          )}

          {!loading && !error && !result && (
            <div className="state empty-state">
              <div className="empty-icon" aria-hidden="true">
                ✦
              </div>
              <h2>{copy.emptyTitle}</h2>
              <p>{copy.emptyBody}</p>
            </div>
          )}

          {!loading && result && (
            <div className="result-stack">
              <div className="result-actions" aria-live="polite">
                <button
                  type="button"
                  className="action-btn copy-btn"
                  onClick={handleCopy}
                >
                  {copyStatus === "copied"
                    ? copy.copied
                    : copyStatus === "failed"
                      ? copy.copyFailed
                      : copy.copyExplanation}
                </button>
                <button
                  type="button"
                  className="action-btn clear-btn"
                  onClick={handleClear}
                >
                  {copy.clear}
                </button>
              </div>

              <ResultCard title={copy.summary} tone="summary" index={0}>
                <p>{result.summary}</p>
              </ResultCard>

              <ResultCard title={copy.meaning} tone="meaning" index={1}>
                <p>{result.whatItMeans}</p>
              </ResultCard>

              <ResultCard title={copy.next} tone="next" index={2}>
                {result.nextSteps.length > 0 ? (
                  <ol>
                    {result.nextSteps.map((step, index) => (
                      <li key={`${index}-${step.slice(0, 24)}`}>{step}</li>
                    ))}
                  </ol>
                ) : (
                  <p className="muted">{copy.noneFound}</p>
                )}
              </ResultCard>

              <ResultCard title={copy.highlights} tone="highlight" index={3}>
                {result.deadlinesAndAmounts.length > 0 ? (
                  <ul className="chips">
                    {result.deadlinesAndAmounts.map((item, index) => (
                      <li key={`${index}-${item.slice(0, 24)}`}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="muted">{copy.noneFound}</p>
                )}
              </ResultCard>

              <ResultCard title={copy.warnings} tone="warning" index={4}>
                {result.warnings.length > 0 ? (
                  <ul>
                    {result.warnings.map((item, index) => (
                      <li key={`${index}-${item.slice(0, 24)}`}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="muted">{copy.noneFound}</p>
                )}
              </ResultCard>
            </div>
          )}
        </section>
      </main>

      <footer>
        <p>{copy.disclaimer}</p>
      </footer>
    </div>
  );
}
