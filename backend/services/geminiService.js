import { GoogleGenAI } from '@google/genai';

export async function generateReply({ message, history }) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw Object.assign(new Error('Gemini is not configured. Add GEMINI_API_KEY to backend/.env.'), { status: 503 });
  const ai = new GoogleGenAI({
    apiKey: key,
    httpOptions: { timeout: 30000, retryOptions: { attempts: 1 } }
  });
  const contents = [
    ...history.map(item => ({ role: item.role === 'assistant' ? 'model' : 'user', parts: [{ text: item.content }] })),
    { role: 'user', parts: [{ text: message }] }
  ];
  try {
    const result = await ai.models.generateContent({ model: process.env.GEMINI_MODEL || 'gemini-3.8-flash', contents });
    const text = result.text?.trim();
    if (!text) throw Object.assign(new Error('Gemini returned an empty response. Please try again.'), { status: 502 });
    return text;
  } catch (error) {
    if (error.status) throw error;
    console.error('Gemini request failed:', error.message);
    const details = String(error.message || '');
    const timedOut = /timeout|timed out|abort/i.test(details);
    const unavailable = /service unavailable/i.test(details);
    const unreachable = /fetch failed|network|socket|econn|enotfound/i.test(details);
    const status = timedOut ? 504 : unavailable ? 503 : 502;
    const friendly = status === 503 ? 'Gemini is temporarily unavailable. Please try again in a moment.' : timedOut ? 'Gemini took too long to respond. Check the connection and try again.' : unreachable ? 'The backend could not reach Gemini. Check its internet connection and try again.' : 'Gemini could not complete the request. Please try again.';
    throw Object.assign(new Error(friendly), { status });
  }
}
