import { useState } from "react";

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

export default function Brief({ items }: { items: Item[] }) {
  const confirmed = items.filter((i) => i.label === "Confirmed");
  const open = items.filter((i) => i.label !== "Confirmed");
  const list = (lines: string[]) =>
    lines.length ? lines.join("\n") : "None yet";

  const [brief, setBrief] = useState(
    [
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
    ].join("\n"),
  );
  const [questions, setQuestions] = useState(
    open
      .filter((i) => i.question)
      .sort((a, b) => rank(a) - rank(b))
      .map((i, n) => `${n + 1}. ${i.question}`)
      .join("\n"),
  );
  const [copied, setCopied] = useState("");

  async function copy(name: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(`${name} copied`);
    } catch {
      setCopied("Copy failed. Select the text and copy it manually.");
    }
  }

  const box = { width: "100%", boxSizing: "border-box" as const, padding: 10 };

  return (
    <section>
      <h2>Editable brief</h2>
      <textarea
        rows={16}
        style={box}
        value={brief}
        onChange={(e) => setBrief(e.target.value)}
      />
      <button onClick={() => copy("Brief", brief)}>Copy brief</button>

      <h2>Questions for the client</h2>
      <textarea
        rows={8}
        style={box}
        value={questions}
        onChange={(e) => setQuestions(e.target.value)}
      />
      <button onClick={() => copy("Questions", questions)}>
        Copy questions
      </button>
      <p>{copied}</p>
    </section>
  );
}
