import { GoogleGenAI } from "@google/genai";

const clientMap = new Map<string, GoogleGenAI>();

export function getGeminiClient(apiKey: string) {
  if (!clientMap.has(apiKey)) {
    clientMap.set(apiKey, new GoogleGenAI({ apiKey }));
  }
  return clientMap.get(apiKey)!;
}

export async function generateWithGemini(
  apiKey: string,
  model: string,
  prompt: string,
  systemInstruction?: string
) {
  const client = getGeminiClient(apiKey);

  const response = await client.models.generateContent({
    model,
    contents: prompt,
    config: systemInstruction
      ? {
          systemInstruction,
        }
      : undefined,
  });

  return response.text;
}
