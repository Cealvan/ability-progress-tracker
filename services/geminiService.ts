import { GoogleGenAI, Type } from "@google/genai";
import { Child, Goal, HomePracticeSuggestion } from "../types";
import { calculateAge } from "../utils/ageCalculator";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function getHomePracticeSuggestions(child: Child, goal: Goal): Promise<HomePracticeSuggestion[]> {

  const { years: ageYears, months: ageMonths } = calculateAge(child.dob);
  const age = `${ageYears} years and ${ageMonths} months old`;

  const prompt = `
    As a pediatric therapy specialist, suggest three simple and fun home practice activities for a child who is ${age}.
    The child is working on the following ${goal.therapyType} goal: "${goal.description}".
    
    The activities should:
    - Be easy for a parent to facilitate.
    - Use common household items.
    - Be engaging and play-based.
    
    Provide the response in the specified JSON format.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
            suggestions: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        title: {
                            type: Type.STRING,
                            description: "A short, catchy title for the activity."
                        },
                        description: {
                            type: Type.STRING,
                            description: "A brief, clear description of how to do the activity."
                        },
                        materials: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING },
                            description: "A list of common household items needed."
                        }
                    },
                    required: ["title", "description", "materials"]
                }
            }
        },
        required: ["suggestions"]
      },
    },
  });

  // The Gemini API response for a JSON schema is a string in `response.text`.
  // It needs to be parsed to be used as a JavaScript object.
  // FIX: Per Gemini API guidelines, trim the response text before parsing JSON.
  // This also improves error logging by capturing the exact string that fails to parse.
  let jsonText = '';
  try {
    jsonText = response.text.trim();
    const parsed = JSON.parse(jsonText);
    
    if (parsed && parsed.suggestions) {
      return parsed.suggestions;
    } else {
      console.error("API response is missing 'suggestions' field:", parsed);
      throw new Error("Invalid response format from API");
    }
  } catch(e) {
      console.error("Failed to parse JSON response from Gemini", e, jsonText);
      throw new Error("Invalid response format from API");
  }
}