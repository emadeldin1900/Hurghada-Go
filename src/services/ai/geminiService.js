import { PLACES_DATA } from '../../data/placesData.js';
import { parseGeminiJson, sanitizeText } from '../../utils/security.js';

const STORAGE_KEY = 'hurghada_gemini_api_key';

const CANDIDATE_MODELS = [
  'gemini-flash-lite-latest',
  'gemini-3-flash-preview',
  'gemini-flash-latest'
];

function getPlacesContextIndex() {
  return PLACES_DATA.map(p =>
    `• ID: ${p.id} | Name: ${p.name} (${p.nameAr}) | Cat: ${p.category} | Area: ${p.area} | Rating: ${p.rating} | Price: ${p.priceEn} | Tags: ${p.tags?.slice(0, 3).join(', ')}`
  ).join('\n');
}

async function callGeminiModels(key, payload) {
  let lastError = null;

  for (const model of CANDIDATE_MODELS) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': key
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const data = await res.json();
        return { data, model };
      }

      const errJson = await res.json().catch(() => ({}));
      lastError = new Error(errJson?.error?.message || `Model ${model} returned HTTP ${res.status}`);
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError || new Error('All Gemini candidate models failed');
}

export const geminiService = {
  getApiKey() {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored && stored.trim().length > 0) return stored.trim();
    }
    const envKey =
      (typeof import.meta !== 'undefined' && import.meta.env?.VITE_GEMINI_API_KEY) ||
      (typeof process !== 'undefined' && process.env?.VITE_GEMINI_API_KEY) ||
      '';
    return envKey.trim();
  },

  setApiKey(key) {
    if (typeof window !== 'undefined') {
      if (key && key.trim()) {
        localStorage.setItem(STORAGE_KEY, key.trim());
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
  },

  hasApiKey() {
    return Boolean(this.getApiKey());
  },

  async testConnection(testKey = null) {
    const key = testKey || this.getApiKey();
    if (!key) throw new Error('No API key provided');

    const payload = {
      contents: [
        {
          role: 'user',
          parts: [{ text: 'Respond with exactly: {"status": "ok", "message": "Gemini connection successful"}' }]
        }
      ],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.1
      }
    };

    const { data } = await callGeminiModels(key, payload);
    return data;
  },

  async generateItinerary({ prompt = '', durationDays = 3, style = 'balanced', lang = 'ar' }) {
    const key = this.getApiKey();
    if (!key) {
      throw new Error('Gemini API key is not configured');
    }

    const cleanPrompt = sanitizeText(prompt, 400);
    const placesContext = getPlacesContextIndex();

    const systemPrompt = `You are "Hara" (هيرا), the local travel concierge for Hurghada Go.
Design a realistic ${durationDays}-day itinerary for Hurghada.
Preferred language emphasis: ${lang === 'ar' ? 'Arabic' : 'English'}.
Trip style: "${sanitizeText(style, 40)}". User request: "${cleanPrompt}".

Rules:
1. Prioritize places from the verified Hurghada directory below.
2. Specify the exact matching "placeId" whenever available.
3. Provide realistic timings and both English and Arabic fields.
4. Return ONLY valid JSON matching the schema below without markdown formatting.

VERIFIED DIRECTORY:
${placesContext}

JSON SCHEMA:
{
  "id": "gemini-${Date.now()}",
  "source": "gemini",
  "labelEn": "Short itinerary label (3-5 words)",
  "labelAr": "عنوان موجز للبرنامج (3-5 كلمات)",
  "titleEn": "Itinerary Title in English",
  "titleAr": "عنوان الرحلة بالعربية",
  "subtitleEn": "${durationDays} Days · Highlights & Timing",
  "subtitleAr": "${durationDays} أيام · أبرز الأنشطة والمواعيد",
  "summaryEn": "2-3 sentence overview highlighting why this itinerary fits.",
  "summaryAr": "ملخص في 2-3 جمل يوضح ميزات البرنامج.",
  "days": [
    {
      "day": 1,
      "titleEn": "Day Theme in English",
      "titleAr": "عنوان اليوم بالعربية",
      "stops": [
        {
          "time": "09:00 AM",
          "place": "Official Venue Name from Directory",
          "placeAr": "اسم المكان بالعربية",
          "placeId": "matching-place-id",
          "noteEn": "Activity note",
          "noteAr": "نصيحة أو وصف النشاط"
        }
      ]
    }
  ]
}`;

    const payload = {
      contents: [
        {
          role: 'user',
          parts: [{ text: systemPrompt }]
        }
      ],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.7,
        topP: 0.95
      }
    };

    const { data } = await callGeminiModels(key, payload);
    const textOutput = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!textOutput) throw new Error('Empty response received from Gemini');

    const parsed = parseGeminiJson(textOutput);
    if (!parsed) throw new Error('Invalid JSON response from Gemini');
    return parsed;
  },

  async askTravelAdvice({ question = '', lang = 'ar' }) {
    const key = this.getApiKey();
    if (!key) throw new Error('Gemini API key is not configured');

    const cleanQuestion = sanitizeText(question, 400);
    const placesContext = getPlacesContextIndex();

    const promptText = `You are "Hara" (هيرا), the travel guide for Hurghada Go.
Answer the traveler's question with practical local tips, recommending specific places from the directory below when relevant.

Question: "${cleanQuestion}"
Preferred response language: ${lang === 'ar' ? 'Arabic' : 'English'}.

VERIFIED DIRECTORY:
${placesContext}`;

    const payload = {
      contents: [{ role: 'user', parts: [{ text: promptText }] }],
      generationConfig: { temperature: 0.7, topP: 0.9 }
    };

    const { data } = await callGeminiModels(key, payload);
    return data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  }
};
