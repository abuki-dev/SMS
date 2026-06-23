import React, { useState } from "react";
import glmClient, { setGlmApiKey } from "../services/glmClient";

export default function GLMTest() {
  const [key, setKey] = useState("");
  const [prompt, setPrompt] = useState(
    "Write a short welcome message for students.",
  );
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const run = async () => {
    setError(null);
    setResult(null);
    if (key) setGlmApiKey(key);
    setLoading(true);
    try {
      const res = await glmClient.generate(prompt, { max_tokens: 200 });
      setResult(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: 12 }}>
      <h3>GLM 5.2 Test</h3>
      <div style={{ marginBottom: 8 }}>
        <label>API Key (optional for quick test):</label>
        <input
          style={{ width: "100%" }}
          value={key}
          onChange={(e) => setKey(e.target.value)}
        />
      </div>
      <div style={{ marginBottom: 8 }}>
        <label>Prompt:</label>
        <textarea
          rows={4}
          style={{ width: "100%" }}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
        />
      </div>
      <button onClick={run} disabled={loading}>
        {loading ? "Running…" : "Run"}
      </button>
      {error && <div style={{ color: "red", marginTop: 8 }}>{error}</div>}
      {result && (
        <div style={{ marginTop: 12 }}>
          <h4>Result</h4>
          <pre style={{ whiteSpace: "pre-wrap" }}>
            {JSON.stringify(result, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}
