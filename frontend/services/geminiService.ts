import { Question } from '../types';

export const getExplanationForAnswer = async (question: Question, incorrectAnswer: string): Promise<{ text: string; source: 'gemini' | 'lesson' }> => {
    const fallback = { text: question.explanation || `The correct answer is “${question.correctAnswer}”. Compare it with “${incorrectAnswer}” and look for the syntax or concept that changes the result.`, source: 'lesson' as const };
    try {
        const response = await fetch('http://localhost:3001/api/ai/explanations', {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            signal: AbortSignal.timeout(25000),
            body: JSON.stringify({ question, incorrectAnswer }),
        });
        const data = await response.json();
        if (!response.ok) {
            return fallback;
        }
        return data.explanation ? { text: data.explanation, source: 'gemini' } : fallback;
    } catch {
        return fallback;
    }
};
