import { GoogleGenAI } from '@google/genai';

function statusFor(error) {
  const status = Number(error.status || error.statusCode);
  if (status) return status;
  const details = String(error.message || '');
  if (/gateway timeout|timeout|timed out|abort/i.test(details)) return 504;
  if (/service unavailable/i.test(details)) return 503;
  return 502;
}

function friendlyError(status, error) {
  if (status === 429) return 'Gemini is busy. Please wait a moment and try again.';
  if (status === 401 || status === 403) return 'Gemini rejected the API key. Check GEMINI_API_KEY.';
  if (status === 503) return 'Gemini is temporarily unavailable. Please try again in a moment.';
  if (status === 504) return 'Gemini took too long to respond. Please try again.';
  if (/fetch failed|network|socket|econn|enotfound/i.test(String(error.message || ''))) {
    return 'The backend could not reach Gemini. Check its internet connection and try again.';
  }
  return 'Gemini could not complete the request. Please try again.';
}

export async function generateReply({ message, history }) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw Object.assign(new Error('Gemini is not configured. Add GEMINI_API_KEY to backend/.env.'), { status: 503 });

  const primaryModel = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
  const fallbackModel = process.env.GEMINI_FALLBACK_MODEL || 'gemini-3.5-flash-lite';
  const timeout = Math.max(5000, Number(process.env.GEMINI_TIMEOUT_MS) || 12000);
  const ai = new GoogleGenAI({ apiKey: key, httpOptions: { timeout, retryOptions: { attempts: 1 } } });
  const contents = [
    ...history.map(item => ({ role: item.role === 'assistant' ? 'model' : 'user', parts: [{ text: item.content }] })),
    { role: 'user', parts: [{ text: message }] }
  ];

  async function request(model) {
    const result = await ai.models.generateContent({ model, contents });
    const text = result.text?.trim();
    if (!text) throw Object.assign(new Error('Gemini returned an empty response.'), { status: 502 });
    return text;
  }

  try {
    return await request(primaryModel);
  } catch (primaryError) {
    const primaryStatus = statusFor(primaryError);
    const shouldFallback = fallbackModel && fallbackModel !== primaryModel && [502, 503, 504].includes(primaryStatus);
    if (shouldFallback) {
      console.warn(`Gemini model ${primaryModel} failed (${primaryStatus}); trying configured fallback.`);
      try {
        return await request(fallbackModel);
      } catch (fallbackError) {
        const status = statusFor(fallbackError);
        console.error(`Gemini fallback failed (${status}):`, fallbackError.message);
        throw Object.assign(new Error(friendlyError(status, fallbackError)), { status });
      }
    }
    console.error(`Gemini request failed (${primaryStatus}):`, primaryError.message);
    throw Object.assign(new Error(friendlyError(primaryStatus, primaryError)), { status: primaryStatus });
  }
}
