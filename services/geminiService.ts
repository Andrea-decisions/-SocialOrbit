
import { GoogleGenAI, Type } from "@google/genai";
import { Person } from "../types";
import { calculatePersonFrequency } from "../utils/dateUtils";

export const getCommunityInsights = async (people: Person[], viewMode: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const communitySummary = people.map(p => {
    const freq = calculatePersonFrequency(p.visits);
    const visits = p.visits.map(v => `${v.startDate} to ${v.endDate}`).join(', ');
    return `${p.nickname} (${p.isFriend ? 'Friend' : 'Peer'}, Status: ${freq}) visits: [${visits}]`;
  }).join('\n');

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze this community directory and their plans.
      View Context: ${viewMode === 'pattern' ? 'Historical Trends' : 'Strict 2026 Commitments'}.
      
      Community Data:
      ${communitySummary}
      
      Provide a summary of the social dynamics and recommend a specific week (1-52) to visit.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            bestWeek: { type: Type.NUMBER },
            insight: { type: Type.STRING },
            vibeSummary: { type: Type.STRING }
          },
          required: ["bestWeek", "insight", "vibeSummary"]
        }
      }
    });

    return { ...JSON.parse(response.text.trim()), error: false };
  } catch (error: any) {
    console.error("Gemini Insight Error:", error);
    
    // Check for 429 quota error
    const isQuotaError = error?.message?.includes('429') || error?.status === 429;
    
    return {
      bestWeek: 12,
      insight: isQuotaError 
        ? "The AI is currently resting due to high demand (Rate Limit), but your local community directory is fully active. Most regulars tend to visit during spring intervals." 
        : "A diverse group of regulars and occasional visitors keeps the energy dynamic.",
      vibeSummary: isQuotaError ? "AI is on a break" : "Steady social flow.",
      error: isQuotaError
    };
  }
};
