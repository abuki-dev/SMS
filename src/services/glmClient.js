let apiKey = import.meta.env.VITE_GLM_API_KEY || null;
const baseUrl = import.meta.env.VITE_GLM_API_URL || "/glm";

export function setGlmApiKey(key) {
  apiKey = key;
}

async function request(url, body) {
  const headers = { "Content-Type": "application/json" };
  if (apiKey) headers.Authorization = `Bearer ${apiKey}`;

  const res = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`GLM request failed: ${res.status} ${text}`);
  }

  return res.json();
}

/**
 * Generate text using GLM 5.2.
 * - `prompt` string or array of messages depending on the provider
 * - `options` provider-specific options (max_tokens, temperature, etc.)
 *
 * Notes: set `VITE_GLM_API_URL` to your provider endpoint that accepts a POST body.
 * If you need a backend proxy, point the URL to your backend route (recommended for secrets).
 */
export async function generate(prompt, options = {}) {
  const body = {
    model: "glm-5.2",
    input: prompt,
    ...options,
  };

  return request(baseUrl, body);
}

export default { setGlmApiKey, generate };
