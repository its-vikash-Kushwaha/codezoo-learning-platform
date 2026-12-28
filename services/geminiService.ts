import { GoogleGenAI } from "@google/genai";
import { Question } from '../types';

const API_KEY = process.env.API_KEY;

export const getExplanationForAnswer = async (question: Question, incorrectAnswer: string): Promise<string> => {
    if (!API_KEY) {
        console.error("API_KEY environment variable not set");
        return "Sorry, the explanation feature is currently unavailable. Please check the API key configuration.";
    }

    try {
        const ai = new GoogleGenAI({ apiKey: API_KEY });
        const prompt = `
        For the following multiple-choice question about Python:
        Question: "${question.question}"
        Options: ${question.options.join(', ')}
        Correct Answer: "${question.correctAnswer}"

        Explain in a simple, encouraging, and beginner-friendly way why the selected answer "${incorrectAnswer}" is incorrect and why "${question.correctAnswer}" is the correct one. Keep the explanation concise (2-3 sentences).
        `;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
        });

        return response.text || 'No explanation was returned. Please try again.';
    } catch (error) {
        console.error("Error getting explanation:", error);
        return "There was an error getting an explanation. Please try again.";
    }
};