import { GoogleGenAI } from "@google/genai";

const getAIClient = () => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing");
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const rewriteText = async (text: string, instruction: string): Promise<string> => {
  try {
    const ai = getAIClient();
    const prompt = `
      Task: Rewrite the following text based on the instruction: "${instruction}".
      
      Original Text: "${text}"
      
      Rules:
      1. Only return the rewritten text.
      2. Do not include any explanations or conversational filler.
      3. Maintain the original language (Portuguese or English, etc).
      4. Keep the length relatively similar unless asked to expand/shorten.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text?.trim() || text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

export const fixGrammar = async (text: string): Promise<string> => {
  return rewriteText(text, "Fix grammar and spelling mistakes, making it professional.");
};

export const makeProfessional = async (text: string): Promise<string> => {
  return rewriteText(text, "Make the tone more professional and formal.");
};

export const summarizeText = async (text: string): Promise<string> => {
  return rewriteText(text, "Summarize this text concisely.");
};
