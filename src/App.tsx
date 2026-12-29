import { useState } from "react";

export default function App() {
  const [text, setText] = useState("");
  const [submitted, setSubmitted] = useState("");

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

      <button disabled={!text.trim()} onClick={() => setSubmitted(text)}>
        Review request
      </button>

      {submitted && (
        <section>
          <h2>Original request</h2>
          <p style={{ whiteSpace: "pre-wrap" }}>{submitted}</p>
        </section>
      )}
    </main>
  );
}
