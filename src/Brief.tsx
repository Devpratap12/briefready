import { useEffect, useState } from "react";

export type Item = {
  category?: string;
  text: string;
  label: string;
  quote: string;
  question: string;
};

// Most important first: scope, date and cost before preferences
const PRIORITY = [
  "pages",
  "features",
  "deadline",
  "budget",
  "content",
  "done",
  "deliverable",
  "design",
  "other",
];
const rank = (i: Item) => PRIORITY.indexOf(i.category ?? "other");

// Read a saved draft; storage can be blocked, so never let it crash the page
export function load<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(key);
    return saved ? (JSON.parse(saved) as T) : fallback;
  } catch {
    return fallback;
  }
}
export function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // The app still works without saving
  }
}

function download(name: string, value: string) {
  const url = URL.createObjectURL(new Blob([value], { type: "text/markdown" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

export default function Brief({ items }: { items: Item[] }) {
  const confirmed = items.filter((i) => i.label === "Confirmed");
  const open = items.filter((i) => i.label !== "Confirmed");
  const list = (lines: string[]) =>
    lines.length ? lines.join("\n") : "None yet";

  const [brief, setBrief] = useState(() =>
    load("br-brief", [
      "PROJECT BRIEF (DRAFT)",
      "",
      "Confirmed requirements:",
      list(confirmed.map((i) => `- ${i.text} ("${i.quote}")`)),
      "",
      "To be confirmed:",
      list(open.map((i) => `- ${i.text}: To be confirmed`)),
      "",
      "Deliverables checklist:",
      list(confirmed.map((i) => `[ ] ${i.text}`)),
    ].join("\n")),
  );
  const [questions, setQuestions] = useState(() =>
    load(
      "br-questions",
      open
        .filter((i) => i.question)
        .sort((a, b) => rank(a) - rank(b))
        .map((i, n) => `${n + 1}. ${i.question}`)
        .join("\n"),
    ),
  );
  useEffect(() => save("br-brief", brief), [brief]);
  useEffect(() => save("br-questions", questions), [questions]);
  const message = `Hi, before I start I need a few details:\n\n${questions}\n\nThank you!`;
  const [copied, setCopied] = useState("");

  async function copy(name: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(`${name} copied`);
    } catch {
      setCopied("Copy failed. Select the text and copy it manually.");
    }
  }

  return (
    <div className="columns even">
      <section className="panel">
        <h2>Editable brief</h2>
        <textarea rows={16} value={brief} onChange={(e) => setBrief(e.target.value)} />
        <button onClick={() => copy("Brief", brief)}>Copy brief</button>{" "}
        <button onClick={() => download("project-brief.md", brief)}>Download .md</button>
      </section>
      <section className="panel">
        <h2>Questions for the client</h2>
        <textarea rows={16} value={questions} onChange={(e) => setQuestions(e.target.value)} />
        <button onClick={() => copy("Questions", questions)}>Copy questions</button>{" "}
        <button onClick={() => copy("Message", message)}>Copy as client message</button>
      </section>
      <p role="status">{copied}</p>
    </div>
  );
}
