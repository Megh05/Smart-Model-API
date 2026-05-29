import { GoogleGenAI } from "@google/genai";

if (!process.env.GEMINI_API_KEY) {
  throw new Error("GEMINI_API_KEY must be set.");
}

export const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface CountingResult {
  profileCount: number;
  confidence: number;
  profileType: string;
  analysis: string;
}

export async function countProfiles(
  imageBase64: string,
  options: {
    profileType?: string;
    sensitivity?: number;
    extraPrompt?: string;
  } = {}
): Promise<CountingResult> {
  const sensitivityNote =
    options.sensitivity !== undefined
      ? `Detection sensitivity is set to ${Math.round(options.sensitivity * 100)}% — be ${options.sensitivity > 0.7 ? "thorough and count every visible profile, even partially visible ones" : "conservative and only count clearly visible profiles"}.`
      : "";

  const profileTypeNote = options.profileType
    ? `The expected profile type is: ${options.profileType}.`
    : "Identify and count all aluminium extrusion profiles visible.";

  const extraNote = options.extraPrompt ? `\nAdditional instructions: ${options.extraPrompt}` : "";

  const prompt = `You are an industrial machine vision AI specialising in counting aluminium extrusion profiles in warehouse and manufacturing settings.

Analyse this image and count the aluminium profiles precisely.

${profileTypeNote}
${sensitivityNote}
${extraNote}

Respond ONLY with valid JSON in this exact format (no markdown, no explanation):
{
  "profileCount": <integer>,
  "confidence": <float between 0 and 1>,
  "profileType": "<detected profile type, e.g. T-section, U-channel, hollow tube, flat bar>",
  "analysis": "<2-3 sentence description of what you see, how you counted, and any challenges>"
}`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: [
      {
        role: "user",
        parts: [
          { inlineData: { mimeType: "image/jpeg", data: imageBase64 } },
          { text: prompt },
        ],
      },
    ],
  });

  const text = response.text ?? "";

  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("AI did not return valid JSON: " + text);
  }

  const parsed = JSON.parse(jsonMatch[0]);

  return {
    profileCount: Number(parsed.profileCount) || 0,
    confidence: Math.min(1, Math.max(0, Number(parsed.confidence) || 0)),
    profileType: String(parsed.profileType || "Unknown"),
    analysis: String(parsed.analysis || ""),
  };
}
