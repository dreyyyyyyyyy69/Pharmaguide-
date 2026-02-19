
import { GoogleGenAI, Content } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Standard content generation for pharmacology info
 */
export async function askPharmacologyAssistant(query: string, history: Content[] = []) {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [...history, { role: 'user', parts: [{ text: query }] }],
      config: {
        systemInstruction: `You are an elite Pharmacology expert. Provide detailed, clinical data.`,
        temperature: 0.7,
      },
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Text Error:", error);
    return null;
  }
}

/**
 * AI Image Generation for Medicine Photos/Structures
 */
export async function generateMedicineImage(prompt: string) {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: `High resolution professional pharmaceutical photography of ${prompt}. Studio lighting, macro lens, white background, ultra-detailed.` }],
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1"
        }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.error("Gemini Image Error:", error);
    return null;
  }
}

/**
 * AI Auto-fill for Medicine Metadata
 */
export async function generateClinicalMetadata(drugName: string) {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Provide JSON metadata for the drug ${drugName}. Return ONLY JSON with keys: category, indication, mechanism, brands (array).`,
      config: {
        responseMimeType: "application/json",
      },
    });
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Metadata Generation Error:", error);
    return null;
  }
}
