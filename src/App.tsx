import { useState } from "react";
import Brief from "./Brief";

export default function App() {
  const [text, setText] = useState("");
  const [submitted, setSubmitted] = useState("");
  const [items, setItems] = useState<
    { text: string; label: string; quote: string; question: string }[]
  >([]);
  const [status, setStatus] = useState("");

  async function review() {
    setSubmitted(text);
    setItems([]);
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

  return (
    <main style={{ maxWidth: 800, margin: "0 auto", padding: 20 }}>
      <h1>BriefReady</h1>
      <p>Paste a client request to get a draft brief.</p>

      <textarea
        rows={8}
        maxLength={4000}
        style={{ width: "100%", boxSizing: "border-box", padding: 10 }}
        placeholder="Build a modern website quickly"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <p>
        <small>
          Your text will be sent to an AI service. Remove private details.
        </small>
      </p>

      <button disabled={!text.trim()} onClick={review}>
        Review request
      </button>

      {submitted && (
        <section>
          <h2>Original request</h2>
          <p style={{ whiteSpace: "pre-wrap" }}>{submitted}</p>
        </section>
      )}
      <p>{status}</p>
      {items.map((i, n) => (
        <p key={n}>
          <b>[{i.label}]</b> {i.text}
          {i.quote && <em> “{i.quote}”</em>}
          {i.question && (
            <>
              <br />
              Ask: {i.question}
            </>
          )}
        </p>
      ))}
      {items.length > 0 && <Brief items={items} />}
    </main>
  );
}
