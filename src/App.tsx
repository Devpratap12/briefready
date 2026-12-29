import { useEffect, useState } from "react";
import Brief, { load, save, type Item } from "./Brief";

const EXAMPLES = [
  "Need a simple site for my bakery with a menu and contact form. I'll send photos. Need it before Diwali.",
  "Build a modern website quickly",
  "We want an online store for our clothing brand with UPI payments. Budget is 30,000 rupees. Launch ASAP.",
  "Can you make a portfolio for me? Keep it clean. 4 pages: Home, About, Work, Contact. I'll write the text.",
  "Our coaching centre needs a page where students can register. My colleague will share the course details next week.",
];

export default function App() {
  const [text, setText] = useState(() => load("br-text", ""));
  const [submitted, setSubmitted] = useState(() => load("br-submitted", ""));
  const [items, setItems] = useState<Item[]>(() => load("br-items", []));
  const [filter, setFilter] = useState("All");
  const [status, setStatus] = useState("");
  const [selected, setSelected] = useState("");
  const loading = status === "Analysing...";

  useEffect(() => save("br-text", text), [text]);
  useEffect(() => {
    save("br-submitted", submitted);
    save("br-items", items);
  }, [submitted, items]);

  function clearBrief() {
    try {
      localStorage.removeItem("br-brief");
      localStorage.removeItem("br-questions");
    } catch {
      // Nothing saved to clear
    }
  }

  function reset() {
    clearBrief();
    setText("");
    setSubmitted("");
    setItems([]);
    setStatus("");
  }

  async function review() {
    clearBrief();
    setFilter("All");
    setSubmitted(text);
    setItems([]);
    setSelected("");
    setStatus("Analysing...");
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setItems(data.items);
      setStatus("");
    } catch (e) {
      setStatus(e instanceof Error ? e.message : "Request failed.");
    }
  }

  const at = selected ? submitted.indexOf(selected) : -1;
  const order = ["Confirmed", "Unclear", "Needs review", "Missing"];

  const count = (label: string) => items.filter((i) => i.label === label).length;
  const percent = items.length ? Math.round((count("Confirmed") / items.length) * 100) : 0;

  return (
    <main>
      <header>
        <h1>Brief<span>Ready</span></h1>
        <p>Turn a vague client message into a clear project brief, without guessing.</p>
      </header>
      <section className="panel">
      <textarea
        rows={5}
        aria-label="Client request"
        maxLength={4000}
        placeholder="Paste the client's message here"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <p>
        <small>
          Your text is sent to an AI service. Remove private details.
        </small>
      </p>
      <button
        className="primary"
        disabled={!text.trim() || loading}
        onClick={review}
      >
        Review request
      </button>{" "}
      <button
        disabled={loading}
        onClick={() => {
          const others = EXAMPLES.filter((e) => e !== text);
          setText(others[Math.floor(Math.random() * others.length)]);
        }}
      >
        Try another example
      </button>
        {(text || items.length > 0) && (
          <button disabled={loading} onClick={reset}>Start over</button>
        )}
      </section>
      <p role="status" className={loading ? "loading" : ""}>{status}</p>
      {items.length > 0 && (
        <>
          <section className="panel">
            <b>{percent}% of points confirmed</b>
            <progress value={percent} max={100} />
            <div className="filters">
              {["All", ...order].map((label) =>
                label === "All" || count(label) ? (
                  <button key={label} aria-pressed={filter === label} onClick={() => setFilter(label)}>
                    {label} ({label === "All" ? items.length : count(label)})
                  </button>
                ) : null,
              )}
            </div>
          </section>
          <div className="columns">
            <section className="original">
              <h2>Original request</h2>
              <p className="card">
                {at < 0 ? (
                  submitted
                ) : (
                  <>
                    {submitted.slice(0, at)}
                    <mark>{selected}</mark>
                    {submitted.slice(at + selected.length)}
                  </>
                )}
              </p>
              <small>Click a finding to highlight its source.</small>
            </section>

            <section>
              <h2>Findings</h2>
              {items
                .filter((i) => filter === "All" || i.label === filter)
                .sort((a, b) => order.indexOf(a.label) - order.indexOf(b.label))
                .map((i, n) => (
                  <div
                    key={n}
                    className="card"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === "Enter" && setSelected(i.quote)}
                    onClick={() => setSelected(i.quote)}
                  >
                    <span className={"tag " + i.label.split(" ")[0]}>
                      {i.label}
                    </span>{" "}
                    <b>{i.text}</b>
                    {i.quote && (
                      <p>
                        <em>“{i.quote}”</em>
                      </p>
                    )}
                    {i.question && <p>Ask: {i.question}</p>}
                  </div>
                ))}
            </section>
          </div>
          <Brief key={submitted} items={items} />
        </>
      )}
    </main>
  );
}
