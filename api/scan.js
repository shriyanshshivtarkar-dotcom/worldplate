// Vercel serverless function. Set GEMINI_API_KEY in the project's environment variables.
const MODEL = 'gemini-3.5-flash-lite';

export default async function handler(req, res) {
  const fail = (code, message) => res.status(code).json({ error: { message } });
  if (req.method !== 'POST') return fail(405, 'Use POST.');
  const key = req.headers['x-goog-api-key'] || process.env.GEMINI_API_KEY;
  if (!key) return fail(500, 'GEMINI_API_KEY is not set on the server.');
  const { contents, generationConfig } = req.body || {};
  const parts = contents?.[0]?.parts;
  if (!Array.isArray(parts) || !parts.length || parts.length > 2) return fail(400, 'Bad request.');
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        contents: [{ role: 'user', parts }],
        generationConfig,
      }),
    });
    res.status(r.status).json(await r.json());
  } catch {
    fail(502, 'Could not reach Gemini.');
  }
}

