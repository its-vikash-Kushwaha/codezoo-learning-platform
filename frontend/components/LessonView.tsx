
import React, { useState, useEffect } from 'react';
import { Skill, Question, Course } from '../types';
import QuestionCard from './QuestionCard';
import LessonComplete from './LessonComplete';
import { RatMascot } from '../constants';
import { SoundManager } from '../utils/sound';
import { getExplanationForAnswer } from '../services/geminiService';

const POINTS_PER_QUESTION = 10;

interface LessonViewProps {
    skill: Skill;
    course: Course;
    onLessonComplete: () => void;
    onExit: () => void;
    addPoints: (points: number) => void;
    soundEnabled: boolean;
}

const LessonView: React.FC<LessonViewProps> = ({ skill, course, onLessonComplete, onExit, addPoints, soundEnabled }) => {
    const [questions, setQuestions] = useState<Question[]>([]);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [score, setScore] = useState(0);
    const [isLoading] = useState(false);
    const [isLessonFinished, setIsLessonFinished] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // State for manual check flow
    const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
    const [isAnswered, setIsAnswered] = useState(false);
    const [isCorrect, setIsCorrect] = useState(false);

    // AI Explanation state
    const [explanation, setExplanation] = useState<string | null>(null);
    const [isLoadingExplanation, setIsLoadingExplanation] = useState(false);
    const [showExplanation, setShowExplanation] = useState(false);


    useEffect(() => {
        // Load questions from skill data, don't generate them
        const lessonQuestions = skill.lessons[0]?.questions;
        if (lessonQuestions && lessonQuestions.length > 0) {
            setQuestions(lessonQuestions);
        } else {
            setError("This lesson has no questions yet. Please check back later.");
        }
    }, [skill]);

    const handleNextQuestion = () => {
        if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(prev => prev + 1);
            setSelectedAnswer(null);
            setIsAnswered(false);
            setExplanation(null);
            setShowExplanation(false);
        } else {
            setIsLessonFinished(true);
        }
    };

    const handleCheckAnswer = () => {
        if (!selectedAnswer) return;

        const currentQ = questions[currentQuestionIndex];
        let correct = false;

        if (currentQ.type === 'fill-in-the-blank') {
            correct = selectedAnswer.trim().toLowerCase() === currentQ.correctAnswer.trim().toLowerCase();
        } else {
            correct = selectedAnswer === currentQ.correctAnswer;
        }

        setIsCorrect(correct);
        setIsAnswered(true);

        if (correct) {
            if (soundEnabled) SoundManager.playCorrect();
            setScore(prev => prev + 1);
            addPoints(POINTS_PER_QUESTION);
        } else {
            if (soundEnabled) SoundManager.playIncorrect();
        }
    };

    const handleGetExplanation = async () => {
        if (!selectedAnswer || isCorrect) return;

        setIsLoadingExplanation(true);
        setShowExplanation(true);
        try {
            const currentQ = questions[currentQuestionIndex];
            const result = await getExplanationForAnswer(currentQ, selectedAnswer);
            setExplanation(result);
        } catch (e) {
            setExplanation("Sorry, I couldn't get an explanation right now. Try again later!");
        } finally {
            setIsLoadingExplanation(false);
        }
    };

    const totalQuestions = questions.length;
    const progress = totalQuestions > 0 ? ((currentQuestionIndex + Number(isAnswered)) / totalQuestions) * 100 : 0;

    const currentQuestion = questions[currentQuestionIndex];

    if (isLoading) {
        return (
            <div className="text-center p-12 bg-white dark:bg-slate-800 rounded-3xl shadow-xl max-w-2xl mx-auto border-2 border-slate-100 dark:border-slate-700">
                <i className="fas fa-circle-notch fa-spin text-5xl text-green-500 mb-6"></i>
                <p className="text-xl font-bold text-slate-700 dark:text-slate-200">Preparing your lesson...</p>
            </div>
        );
    }

    if (error || !currentQuestion) {
        return (
            <div className="text-center p-8 bg-white dark:bg-slate-800 border-2 border-red-100 dark:border-red-900 rounded-3xl max-w-2xl mx-auto shadow-lg">
                <div className="bg-red-50 dark:bg-red-900/20 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i className="fas fa-exclamation-triangle text-3xl text-red-500"></i>
                </div>
                <p className="text-lg mb-6 text-slate-700 dark:text-slate-200 font-medium">{error || "Could not load the question."}</p>
                <button onClick={onExit} className="bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 font-bold py-3 px-8 rounded-xl transition-colors">
                    Back to Course
                </button>
            </div>
        )
    }

    if (isLessonFinished) {
        return <LessonComplete score={score} totalQuestions={totalQuestions} onContinue={onLessonComplete} soundEnabled={soundEnabled} />;
    }

    return (
        <div className="w-full max-w-2xl mx-auto pb-4">
            {/* Header and Progress Bar */}
            <div className="flex items-center justify-between mb-8 gap-6">
                <button onClick={onExit} aria-label="Exit lesson" className="min-h-11 min-w-11 text-slate-500 hover:text-slate-500 dark:hover:text-slate-200 transition">
                    <i className="fas fa-times text-2xl"></i>
                </button>
                <div className="w-full">
                    <p className="mb-2 text-sm font-bold text-slate-700 dark:text-slate-200">Question {currentQuestionIndex + 1} of {totalQuestions}</p>
                    <div role="progressbar" aria-label="Lesson progress" aria-valuenow={Math.round(progress)} className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-3 relative overflow-hidden">
                    <div
                        className="bg-green-500 h-full rounded-full transition-all duration-500"
                        style={{ width: `${progress}%` }}
                    >
                        <div className="absolute top-0 right-0 bottom-0 left-0 bg-white/20 w-full h-full animate-pulse"></div>
                    </div>
                    </div>
                </div>
                <div className="text-xl font-black text-amber-500 flex items-center gap-2">
                    <i className="fas fa-bolt"></i>
                    <span>{score * POINTS_PER_QUESTION}</span>
                </div>
            </div>

            <div className="mb-4 text-center">
                <h2 className="text-slate-400 dark:text-slate-500 text-xs font-black uppercase tracking-widest">{course.title} &bull; {skill.title}</h2>
            </div>

            {/* Question Card */}
            <QuestionCard
                question={currentQuestion}
                onOptionSelect={setSelectedAnswer}
                selectedOption={selectedAnswer}
                isAnswered={isAnswered}
            />

            {/* Answer feedback */}
            {isAnswered && (
                <div role="status" className="flex items-center gap-4 w-full animate-fade-in cz-card mt-5 p-4">
                    {/* Interaction Character */}
                    <div>
                        <RatMascot className="w-20 h-20" emotion={isCorrect ? 'excited' : 'sad'} />
                    </div>

                    <div>
                        <h3 className={`font-black text-2xl ${isCorrect ? 'text-green-700 dark:text-green-400' : 'text-rose-700 dark:text-rose-400'}`}>
                            <span aria-hidden="true" className="mr-2">{isCorrect ? '✓' : '×'}</span>
                            {isCorrect ? 'Excellent!' : 'Incorrect'}
                        </h3>
                        {!isCorrect && currentQuestion.type !== 'fill-in-the-blank' && <p className="text-rose-600 dark:text-rose-400 text-sm font-semibold">Correct answer: {currentQuestion.correctAnswer}</p>}
                    </div>
                </div>
            )}
            {isAnswered && !isCorrect && (
                <div className="mt-6 animate-fade-in">
                    {!showExplanation ? (
                        <button
                            onClick={handleGetExplanation}
                            className="w-full bg-indigo-50 dark:bg-indigo-900/20 border-2 border-indigo-200 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400 font-bold py-4 rounded-2xl hover:bg-indigo-100 dark:hover:bg-indigo-900/30 transition-all flex items-center justify-center gap-3"
                        >
                            <i className="fas fa-magic"></i>
                            <span>Ask Squeaky for Help (AI Explanation)</span>
                        </button>
                    ) : (
                        <div className="bg-indigo-50 dark:bg-indigo-900/20 border-2 border-indigo-200 dark:border-indigo-800 p-6 rounded-2xl">
                            <div className="flex items-center gap-3 mb-3">
                                <RatMascot className="w-10 h-10" emotion="happy" />
                                <h3 className="font-black text-indigo-700 dark:text-indigo-300">Squeaky Explains</h3>
                            </div>
                            {isLoadingExplanation ? (
                                <div className="flex items-center gap-3 text-indigo-500">
                                    <i className="fas fa-circle-notch fa-spin"></i>
                                    <span className="font-semibold">Thinking...</span>
                                </div>
                            ) : (
                                <p className="text-indigo-800 dark:text-indigo-200 font-medium leading-relaxed">{explanation}</p>
                            )}
                        </div>
                    )}
                </div>
            )}

            {/* Action Buttons */}
            <div className="cz-lesson-actions sticky bottom-0 z-40 mt-5 border-t border-slate-200 bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-900">
                <div className="mx-auto flex max-w-4xl items-center">
                    <div className="flex gap-4 w-full md:w-auto ml-auto">
                        {isAnswered ? (
                            <button
                                onClick={handleNextQuestion}
                                className="cz-primary w-full md:w-auto"
                            >
                                Continue
                            </button>
                        ) : (
                            <button
                                onClick={handleCheckAnswer}
                                disabled={!selectedAnswer}
                                className="cz-primary w-full md:w-auto disabled:cursor-not-allowed"
                            >
                                Check answer
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LessonView;
