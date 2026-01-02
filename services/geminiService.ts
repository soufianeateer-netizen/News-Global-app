
import { GoogleGenAI, Type } from "@google/genai";
import { NewsItem } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Utility to extract and clean JSON from model response.
 * Handles cases where the model might wrap JSON in markdown blocks.
 */
function parseGeminiResponse(text: string): any {
  try {
    const cleaned = text
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();
    return JSON.parse(cleaned);
  } catch (e) {
    console.error("Failed to parse Gemini JSON:", e, text);
    return [];
  }
}

export async function fetchNewsByTab(tab: string, category?: string): Promise<NewsItem[]> {
  const prompt = `Generate exactly 6 detailed news/event articles for the section "${tab}"${category ? ` in category "${category}"` : ''}.
  
  JSON Requirements per item:
  - id: unique slug
  - title: headline (max 45 chars)
  - description: 2-sentence summary
  - content: 3-4 paragraphs of detailed reporting
  - image: https://picsum.photos/seed/{id}/1200/800
  - photos: array of 3 URLs using https://picsum.photos/seed/{id}-1/800/600
  - date: YYYY-MM-DD
  - category: string
  - locationName: City, Country
  - price: number (20-200) or null
  - isBreaking: boolean
  - isLive: boolean

  CRITICAL: Return ONLY valid JSON. Escape all double quotes within strings.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              content: { type: Type.STRING },
              image: { type: Type.STRING },
              photos: { type: Type.ARRAY, items: { type: Type.STRING } },
              date: { type: Type.STRING },
              category: { type: Type.STRING },
              locationName: { type: Type.STRING },
              price: { type: Type.NUMBER },
              isBreaking: { type: Type.BOOLEAN },
              isLive: { type: Type.BOOLEAN }
            },
            required: ["id", "title", "description", "content", "image", "date", "category"]
          }
        }
      }
    });

    return parseGeminiResponse(response.text || "[]");
  } catch (error) {
    console.error("Error in fetchNewsByTab:", error);
    // Return empty list on 500 or other API errors to allow app to remain functional
    return [];
  }
}

export async function searchNews(query: string): Promise<NewsItem[]> {
  const prompt = `Search results for: "${query}". 
  Provide 5 relevant news items in JSON format. 
  Each must include: id, title, description, content, image, locationName, date, category.
  Use https://picsum.photos/seed/{id}/800/600 for images.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              content: { type: Type.STRING },
              image: { type: Type.STRING },
              date: { type: Type.STRING },
              category: { type: Type.STRING },
              locationName: { type: Type.STRING }
            },
            required: ["id", "title", "description", "content", "image", "date", "category"]
          }
        }
      }
    });

    return parseGeminiResponse(response.text || "[]");
  } catch (error) {
    console.error("Error in searchNews:", error);
    return [];
  }
}
