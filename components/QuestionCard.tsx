import React from 'react';
import { Question } from '../types';

interface QuestionCardProps {
  question: Question;
  onOptionSelect: (option: string) => void;
  selectedOption: string | null;
  isAnswered: boolean;
}

const QuestionCard: React.FC<QuestionCardProps> = ({ question, onOptionSelect, selectedOption, isAnswered }) => {

  const getOptionClass = (option: string) => {
    const isSelected = selectedOption === option;

    if (!isAnswered) {
      if (isSelected) {
          return 'bg-green-50 border-green-400 text-green-700 ring-2 ring-green-400 shadow-md dark:bg-green-900/20 dark:border-green-600 dark:text-green-300 dark:ring-green-600';
      }
      return 'bg-white border-slate-200 hover:bg-slate-50 hover:border-slate-300 text-slate-600 shadow-sm dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:border-slate-600';
    }

    if (option === question.correctAnswer) {
      return 'bg-green-50 border-green-500 text-green-800 ring-1 ring-green-500 dark:bg-green-900/30 dark:border-green-600 dark:text-green-300 dark:ring-green-600';
    }
    
    if (isSelected) { // Incorrect selected option
      return 'bg-rose-50 border-rose-500 text-rose-800 animate-shake ring-1 ring-rose-500 dark:bg-rose-900/20 dark:border-rose-600 dark:text-rose-300 dark:ring-rose-600';
    }

    return 'bg-slate-50 border-slate-200 text-slate-300 opacity-50 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-600';
  };

  const answerBadge = (label: 'Correct' | 'Incorrect' | 'Selected') => (
    <span className="inline-flex items-center justify-center gap-1 text-xs font-bold">
      <span aria-hidden="true">{label === 'Correct' ? '✓' : label === 'Incorrect' ? '×' : '●'}</span>
      {label}
    </span>
  );

  const optionStatus = (option: string) => {
    if (isAnswered && option === question.correctAnswer) return answerBadge('Correct');
    if (selectedOption === option) return answerBadge(isAnswered ? 'Incorrect' : 'Selected');
    return null;
  };

  const renderContent = () => {
      if (question.type === 'fill-in-the-blank') {
          return (
              <div className="w-full">
                   <input 
                        type="text" 
                        value={selectedOption || ''} 
                        onChange={(e) => onOptionSelect(e.target.value)}
                        disabled={isAnswered}
                        aria-label="Your answer" placeholder="Type your answer here..."
                        className={`w-full p-6 text-xl rounded-2xl border-4 outline-none font-bold transition-all ${isAnswered 
                            ? (selectedOption?.trim().toLowerCase() === question.correctAnswer.trim().toLowerCase() 
                                ? 'border-green-500 bg-green-50 text-green-800' 
                                : 'border-rose-500 bg-rose-50 text-rose-800')
                            : 'border-slate-200 bg-slate-50 focus:bg-white focus:border-green-500 text-slate-700 dark:bg-slate-900 dark:border-slate-600 dark:text-white dark:focus:border-green-400'
                        }`}
                   />
                   {isAnswered && selectedOption?.trim().toLowerCase() !== question.correctAnswer.trim().toLowerCase() && (
                       <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 font-semibold text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
                           Correct answer: {question.correctAnswer}
                       </div>
                   )}
              </div>
          )
      }

      if (question.type === 'true-false') {
           return (
              <div className="grid grid-cols-2 gap-6">
                 {['True', 'False'].map((option) => (
                    <button
                        key={option}
                        onClick={() => onOptionSelect(option)}
                        aria-pressed={selectedOption === option}
                        disabled={isAnswered}
                        className={`p-8 rounded-2xl text-2xl font-black border-b-[6px] transition-all duration-200 ${getOptionClass(option)} ${isAnswered ? 'cursor-default' : 'cursor-pointer active:border-b-2 active:translate-y-1'}`}
                    >
                        {option}
                        <span className="block">{optionStatus(option)}</span>
                    </button>
                 ))}
              </div>
           )
      }

      // Default: Multiple Choice
      return (
        <div className="space-y-4">
            {question.options.map((option, index) => (
            <button
                key={index}
                onClick={() => onOptionSelect(option)}
                aria-pressed={selectedOption === option}
                disabled={isAnswered}
                className={`w-full text-left p-5 rounded-2xl text-lg border-2 border-b-[4px] transition-all duration-200 font-semibold flex items-center gap-5 group ${getOptionClass(option)} ${isAnswered ? 'cursor-default' : 'cursor-pointer active:border-b-2 active:translate-y-0.5'}`}
            >
                <div className={`w-9 h-9 shrink-0 rounded-xl flex items-center justify-center border-2 text-sm font-black transition-colors ${selectedOption === option ? (isAnswered ? (option === question.correctAnswer ? 'border-green-500 bg-green-500 text-white' : 'border-rose-500 bg-rose-500 text-white') : 'border-green-500 bg-green-500 text-white') : 'border-slate-200 text-slate-400 group-hover:border-slate-300 dark:border-slate-600 dark:text-slate-500 dark:group-hover:border-slate-500'}`}>
                    {String.fromCharCode(65 + index)}
                </div>
                <span className="min-w-0 flex-1 break-words">{option}</span>
                {optionStatus(option)}
            </button>
            ))}
        </div>
      )
  }

  return (
    <div className="bg-white dark:bg-slate-800 p-4 sm:p-8 rounded-3xl shadow-sm border-2 border-slate-100 dark:border-slate-700 transition-colors">
      <h2 className="text-2xl font-bold mb-8 text-slate-800 dark:text-white leading-snug">{question.question}</h2>
      {renderContent()}
    </div>
  );
};

export default QuestionCard;