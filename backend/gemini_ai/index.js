
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({});
export async function call_gemini(places) {
  console.log("Calling gemini api");

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `
You are a helpful assistant.

I am a freelancer who helps local businesses digitalize their business (Google Maps, WhatsApp ordering, website, online marketing, etc.).

I will give you a JSON array of shop objects.

Your task:
Generate one short, professional, friendly marketing message for each shop owner suggesting 1–2 ways to digitalize their business.

IMPORTANT RULES:
1. Return ONLY a JSON array of strings.
2. The array length MUST be exactly ${places.length}.
3. Each string should be a message for the corresponding shop in the same order.
4. Do NOT return any extra text. Only JSON array.

Shop Data:
${JSON.stringify(places)}
`
  });

  return response.text;
}