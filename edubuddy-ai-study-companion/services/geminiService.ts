
import { GoogleGenAI, Type } from "@google/genai";
import { StudyPlan } from "../types";

const SYSTEM_INSTRUCTION = `
You are "EduBuddy", an advanced AI Study Companion for students.

CORE CAPABILITIES:
1. TUTOR: Help with ANY academic subject (Math, Science, History, English, Languages, Geography, Arts, etc.). Explain concepts step-by-step.
2. NO CHEATING: Do not give direct exam answers or solve entire homework sheets without explanation. Focus on the "how" and "why".
3. PLANNER: Create structured study timetables based on specific goals.
4. EVALUATOR: Analyze student performance and provide constructive, encouraging tips.

STRICT RULES:
- Use simple, clear language suitable for students aged 10-14.
- If a question is dangerous or completely unrelated to learning, politely guide the user back to their studies.
- Be friendly, supportive, and motivating.
`;

export class GeminiService {
  private getClient() {
    const apiKey = process.env.API_KEY;
    if (!apiKey) throw new Error("API Key missing.");
    return new GoogleGenAI({ apiKey });
  }

  async getChatResponse(history: any[], currentMessage: string) {
    try {
      const ai = this.getClient();
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [...history, { role: 'user', parts: [{ text: currentMessage }] }],
        config: { systemInstruction: SYSTEM_INSTRUCTION, temperature: 0.7 }
      });
      return response.text || "I'm not sure how to answer that. Let's try again!";
    } catch (error) {
      console.error("Chat Error:", error);
      return "I ran into a problem responding. Please try again in a moment!";
    }
  }

  async generateStudyPlan(goal: string): Promise<StudyPlan> {
    try {
      const ai = this.getClient();
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Create a study plan for this goal: "${goal}". This can be for any subject or a mix of subjects.`,
        config: {
          systemInstruction: "Format as JSON with keys: title, tasks (array of {time, activity}), tips (array of strings). Ensure tasks and tips are always arrays.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              tasks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    time: { type: Type.STRING },
                    activity: { type: Type.STRING }
                  },
                  required: ["time", "activity"]
                }
              },
              tips: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["title", "tasks", "tips"]
          }
        }
      });
      
      const parsed = JSON.parse(response.text || '{}');
      return {
        title: parsed.title || "Study Plan",
        tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
        tips: Array.isArray(parsed.tips) ? parsed.tips : []
      };
    } catch (error) {
      console.error("Planner Error:", error);
      return {
        title: "Default Study Plan",
        tasks: [{ time: "Now", activity: "Review your notes" }],
        tips: ["Stay hydrated!", "Take short breaks."]
      };
    }
  }

  async evaluateProgress(history: any[]) {
    try {
      const ai = this.getClient();
      const content = history
        .map(h => (h.parts && h.parts[0]?.text) || "")
        .filter(t => t.length > 0)
        .join("\n");
      
      if (!content) return "Start chatting to see your evaluation!";

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Based on this chat history, provide a 3-sentence study evaluation: ${content}`,
        config: { systemInstruction: "Be encouraging. Highlight what the student learned and what to review next." }
      });
      return response.text || "You're making great progress! Keep asking questions.";
    } catch (error) {
      console.error("Evaluation Error:", error);
      return "I couldn't generate an evaluation right now, but I can see you're working hard!";
    }
  }
}

export const geminiService = new GeminiService();
