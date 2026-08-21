const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY;
const OPENAI_MODEL = import.meta.env.VITE_OPENAI_MODEL || 'gpt-4o-mini';
const OPENAI_URL = 'https://api.openai.com/v1/chat/completions';

/**
 * invokeLLM — thin wrapper around the OpenAI Chat Completions API.
 *
 * - Without `response_json_schema`: returns the raw text reply (string).
 * - With `response_json_schema`: asks the model for JSON matching that shape
 *   and returns the parsed object.
 *
 * Requires VITE_OPENAI_API_KEY in your .env file. Runs entirely client-side,
 * which means the API key is exposed to anyone who opens devtools — fine for
 * local/personal use, not for a public deployment.
 */
export async function invokeLLM({ prompt, response_json_schema }) {
  if (!OPENAI_API_KEY) {
    throw new Error('AI features need an OpenAI API key. Add VITE_OPENAI_API_KEY to your .env file (see .env.example) and restart the dev server.');
  }

  let content = prompt;
  const body = {
    model: OPENAI_MODEL,
    temperature: 0.7,
  };

  if (response_json_schema) {
    body.response_format = { type: 'json_object' };
    content += `\n\nRespond with ONLY valid JSON (no markdown code fences, no commentary) matching this shape:\n${JSON.stringify(response_json_schema)}`;
  }

  body.messages = [{ role: 'user', content }];

  const res = await fetch(OPENAI_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${OPENAI_API_KEY}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `AI request failed (${res.status})`);
  }

  const data = await res.json();
  const reply = data.choices?.[0]?.message?.content ?? '';

  if (response_json_schema) {
    try {
      return JSON.parse(reply);
    } catch {
      throw new Error('AI returned invalid JSON — try again.');
    }
  }
  return reply;
}

const RESUME_FIELDS_SCHEMA = {
  type: 'object',
  properties: {
    name: { type: 'string' },
    title: { type: 'string' },
    email: { type: 'string' },
    phone: { type: 'string' },
    location: { type: 'string' },
    linkedin: { type: 'string' },
    summary: { type: 'string' },
    skills: { type: 'array', items: { type: 'string' } },
    experiences: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          company: { type: 'string' },
          from: { type: 'string' },
          to: { type: 'string' },
          desc: { type: 'string' },
        },
      },
    },
    education: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          school: { type: 'string' },
          degree: { type: 'string' },
          field: { type: 'string' },
          year: { type: 'string' },
        },
      },
    },
  },
};

/**
 * extractResumeFields — given raw resume text (already extracted client-side
 * from a PDF/DOCX/TXT upload), asks the AI to structure it into the fields
 * the resume builder form expects.
 */
export async function extractResumeFields(rawText) {
  const parsed = await invokeLLM({
    prompt: `Extract structured resume data from the following resume text. Fill every field you can confidently find; leave unknown fields as empty strings or empty arrays. Do not invent information that isn't present.\n\nRESUME TEXT:\n${rawText}`,
    response_json_schema: RESUME_FIELDS_SCHEMA,
  });
  return { ...parsed, raw_text: rawText };
}
