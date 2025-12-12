import { GoogleGenAI, Type } from "@google/genai";
import { AI_SYSTEM_INSTRUCTION } from '../constants';
import { AICommentary } from '../types';

const apiKey = process.env.API_KEY || '';
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

export const generateGameCommentary = async (
  guess: number,
  target: number,
  attemptsLeft: number,
  gameStatus: string,
  min: number,
  max: number
): Promise<AICommentary> => {
  if (!ai) {
    return {
      text: "Beep boop. API key missing. I have no personality.",
      mood: "neutral"
    };
  }

  // Helper context for the AI to give better hints
  const diff = Math.abs(target - guess);
  let hintContext = "";
  if (gameStatus === 'PLAYING') {
      if (diff === 0) hintContext = "They won!";
      else if (diff <= 3) hintContext = "EXTREMELY CLOSE!";
      else if (diff <= 10) hintContext = "Very close.";
      else if (diff <= 25) hintContext = "Getting warmer.";
      else hintContext = "Far off.";
  }

  const prompt = `
    Context:
    - Target Number: ${target}
    - User Guess: ${guess}
    - Difference: ${diff}
    - Distance Context: ${hintContext}
    - Range: ${min} to ${max}
    - Attempts Left: ${attemptsLeft}
    - Game Status: ${gameStatus}
    
    Provide a reaction. If playing, give a helpful hint about direction (Higher/Lower) and closeness.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: AI_SYSTEM_INSTRUCTION,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            text: { type: Type.STRING },
            mood: { type: Type.STRING, enum: ['neutral', 'happy', 'sarcastic', 'angry', 'thinking'] },
          },
          required: ['text', 'mood'],
        }
      },
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("Empty response");
    
    return JSON.parse(jsonText) as AICommentary;
  } catch (error) {
    console.error("AI Generation Error:", error);
    return {
      text: "My circuits are fried... try guessing again.",
      mood: "neutral"
    };
  }
};