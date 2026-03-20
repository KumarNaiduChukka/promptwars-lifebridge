import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface AnalysisResult {
  summary: string;
  insights: string[];
  actions: string[];
  priority: "Low" | "Medium" | "High" | "Emergency";
  category: "Medical" | "Accident" | "Disaster" | "General";
}

export async function analyzeInput(input: string, imageBase64?: string): Promise<AnalysisResult> {
  const model = "gemini-3-flash-preview";
  
  const prompt = `
    Analyze the following input and provide a structured response for "LifeBridge AI".
    The input might be messy, unstructured, or urgent.
    
    Input: "${input}"
    
    Extract:
    1. A concise situation summary.
    2. Critical insights (key facts or risks).
    3. Recommended actionable steps.
    4. Priority level (Low, Medium, High, Emergency).
    5. Scenario category (Medical, Accident, Disaster, General).
    
    Format the output as JSON.
  `;

  const parts: any[] = [{ text: prompt }];
  if (imageBase64) {
    parts.push({
      inlineData: {
        mimeType: "image/jpeg",
        data: imageBase64,
      },
    });
  }

  const response = await ai.models.generateContent({
    model,
    contents: { parts },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          insights: { type: Type.ARRAY, items: { type: Type.STRING } },
          actions: { type: Type.ARRAY, items: { type: Type.STRING } },
          priority: { type: Type.STRING, enum: ["Low", "Medium", "High", "Emergency"] },
          category: { type: Type.STRING, enum: ["Medical", "Accident", "Disaster", "General"] },
        },
        required: ["summary", "insights", "actions", "priority", "category"],
      },
    },
  });

  try {
    return JSON.parse(response.text || "{}") as AnalysisResult;
  } catch (e) {
    console.error("Failed to parse Gemini response:", e);
    throw new Error("Failed to analyze the situation. Please try again.");
  }
}
