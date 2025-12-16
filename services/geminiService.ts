import { GoogleGenAI, Type } from "@google/genai";
import { BioGenerationResult } from "../types";

// Initialize Gemini AI Client
// Note: API Key is accessed via process.env.API_KEY as per guidelines
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateUserBio = async (name: string, email: string): Promise<BioGenerationResult> => {
  try {
    const model = "gemini-2.5-flash";
    const prompt = `
      Generate a creative, professional, yet slightly witty user bio for a tech enthusiast named "${name}" who uses an email starting with "${email.split('@')[0]}". 
      The bio should be under 200 characters. 
      Also provide 3 keywords that describe this persona.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            bio: {
              type: Type.STRING,
              description: "The generated user bio.",
            },
            keywords: {
              type: Type.ARRAY,
              items: {
                type: Type.STRING
              },
              description: "Three keywords describing the persona."
            }
          },
          required: ["bio", "keywords"]
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response from Gemini");
    }

    return JSON.parse(text) as BioGenerationResult;

  } catch (error) {
    console.error("Gemini Bio Generation Error:", error);
    // Fallback in case of error
    return {
      bio: `A mysterious tech enthusiast named ${name}.`,
      keywords: ["Tech", "Mystery", "User"]
    };
  }
};