import { useState } from "react";
import Brief, { type Item } from "./Brief";

const EXAMPLE =
  "Need a simple site for my bakery with a menu and contact form. I'll send photos. Need it before Diwali.";

export default function App() {
  const [text, setText] = useState("");
  const [submitted, setSubmitted] = useState("");
  const [items, setItems] = useState<Item[]>([]);
  const [status, setStatus] = useState("");
  const [selected, setSelected] = useState("");
  const loading = status === "Analysing...";

  async function review() {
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

  return (
    <main>
      <h1>BriefReady</h1>
      <p>
        Paste a client request. See what is confirmed, what is unclear and what
        to ask.
      </p>
      <textarea
        rows={6}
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
      <button disabled={loading} onClick={() => setText(EXAMPLE)}>
        Try an example
      </button>
      <p role="status">{status}</p>
      {items.length > 0 && (
        <>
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
              {[...items]
                .sort((a, b) => order.indexOf(a.label) - order.indexOf(b.label))
                .map((i, n) => (
                  <div
                    key={n}
                    className="card"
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
          <Brief items={items} />
        </>
      )}
    </main>
  );
}
