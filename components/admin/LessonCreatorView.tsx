
import React, { useState } from 'react';
import { Course, Question, Skill, Lesson, QuestionType } from '../../types';

interface LessonCreatorViewProps {
    onSaveCourse: (course: Course) => Promise<void>;
    onBack: () => void;
    initialCourse?: Course;
}

const getBlankCourse = (): Course => ({
    id: 'custom-' + crypto.randomUUID(),
    title: '',
    description: '',
    icon: 'fa-star',
    age: 'All',
    difficulty: 'Beginner',
    lessonsCount: 0,
    duration: 'N/A',
    color: 'blue',
    skills: [],
});

const getBlankSkill = (): Skill => ({
    id: `s-${Date.now()}`,
    title: '',
    description: '',
    isMilestone: false,
    lessons: [],
});

const getBlankLesson = (): Lesson => ({
    id: `l-${Date.now()}`,
    title: '',
    questions: [],
});


const LessonCreatorView: React.FC<LessonCreatorViewProps> = ({ onSaveCourse, onBack, initialCourse }) => {
    const [course, setCourse] = useState<Course>(initialCourse || getBlankCourse());
    const [activeSelection, setActiveSelection] = useState<{ type: 'course' | 'skill' | 'lesson'; skillId?: string; lessonId?: string }>({ type: 'course' });
    
    // --- State Updaters ---
    const updateCourseDetail = (field: keyof Course, value: any) => {
        setCourse(prev => ({...prev, [field]: value}));
    };

    const addSkill = () => {
        setCourse(prev => ({ ...prev, skills: [...prev.skills, getBlankSkill()] }));
    };
    
    const updateSkill = (skillId: string, field: keyof Skill, value: any) => {
        setCourse(prev => ({
            ...prev,
            skills: prev.skills.map(s => s.id === skillId ? { ...s, [field]: value } : s)
        }));
    };
    
    const deleteSkill = (skillId: string) => {
        setCourse(prev => ({...prev, skills: prev.skills.filter(s => s.id !== skillId)}));
        setActiveSelection({ type: 'course' });
    };

    const addLesson = (skillId: string) => {
        const newLesson = getBlankLesson();
        setCourse(prev => ({
            ...prev,
            skills: prev.skills.map(s => s.id === skillId ? { ...s, lessons: [...s.lessons, newLesson] } : s)
        }));
        setActiveSelection({ type: 'lesson', skillId, lessonId: newLesson.id });
    };
    
    const updateLesson = (skillId: string, lessonId: string, field: keyof Lesson, value: any) => {
        setCourse(prev => ({
            ...prev,
            skills: prev.skills.map(s => s.id === skillId ? {
                ...s,
                lessons: s.lessons.map(l => l.id === lessonId ? { ...l, [field]: value } : l)
            } : s)
        }));
    };
    
    const deleteLesson = (skillId: string, lessonId: string) => {
        setCourse(prev => ({
            ...prev,
            skills: prev.skills.map(s => s.id === skillId ? {
                ...s,
                lessons: s.lessons.filter(l => l.id !== lessonId)
            } : s)
        }));
        setActiveSelection({ type: 'skill', skillId });
    };

    const [isSaving, setIsSaving] = useState(false);
    const [saveError, setSaveError] = useState('');

    const handleSubmit = async () => {
        if (!course.title || !course.description) {
            alert('Please provide a title and description for the course.');
            return;
        }
        setIsSaving(true);
        setSaveError('');
        try {
            await onSaveCourse(course);
        } catch (error) {
            setSaveError(error instanceof Error ? error.message : 'Could not save the course.');
        } finally {
            setIsSaving(false);
        }
    };

    const renderEditor = () => {
        const { type, skillId, lessonId } = activeSelection;

        if (type === 'course') {
            return <CourseEditor course={course} onUpdate={updateCourseDetail} />;
        }
        if (type === 'skill' && skillId) {
            const skill = course.skills.find(s => s.id === skillId);
            return skill ? <SkillEditor skill={skill} onUpdate={updateSkill} onDelete={deleteSkill} onAddLesson={addLesson} /> : null;
        }
        if (type === 'lesson' && skillId && lessonId) {
            const skill = course.skills.find(s => s.id === skillId);
            const lesson = skill?.lessons.find(l => l.id === lessonId);
            return (skill && lesson) ? <LessonEditor lesson={lesson} skillId={skillId} onUpdate={updateLesson} onDelete={deleteLesson} /> : null;
        }
        return <div className="text-center text-gray-500 p-8">Select an item from the left to edit it.</div>;
    };

    return (
        <div className="max-w-screen-xl mx-auto">
             <header className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-4">
                    <button onClick={onBack} className="text-gray-500 hover:text-gray-900 font-semibold flex items-center gap-2">
                        <i className="fas fa-arrow-left"></i> Back to Admin
                    </button>
                    <h2 className="text-2xl font-bold">{initialCourse ? 'Edit Course' : 'Create Course'}</h2>
                </div>
                <button onClick={handleSubmit} disabled={isSaving} className="bg-purple-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-2 text-sm">
                   <i className="fas fa-save"></i> {initialCourse ? 'Update' : 'Save'} Course
                </button>
            </header>
            {saveError && <p role="alert" className="px-6 py-2 text-red-700">{saveError}</p>}

            <div className="grid grid-cols-12 gap-8">
                {/* Left Panel: Course Structure */}
                <div className="col-span-4 bg-white p-4 rounded-lg border border-gray-200 shadow-sm self-start">
                    <h3 className="text-lg font-bold text-gray-800 p-2">Course Structure</h3>
                    <ul className="space-y-1">
                        {/* Course Title */}
                        <StructureItem
                            label={course.title || 'Course Details'}
                            icon="fa-book"
                            isSelected={activeSelection.type === 'course'}
                            onClick={() => setActiveSelection({ type: 'course' })}
                        />

                        {/* Skills and Lessons */}
                        {course.skills.map(skill => (
                            <li key={skill.id} className="pl-4">
                                <StructureItem
                                    label={skill.title || 'New Skill'}
                                    icon={skill.isMilestone ? "fa-chess-rook" : "fa-lightbulb"}
                                    isSelected={activeSelection.type === 'skill' && activeSelection.skillId === skill.id}
                                    onClick={() => setActiveSelection({ type: 'skill', skillId: skill.id })}
                                />
                                <ul className="pl-6 border-l-2 border-gray-200 ml-3">
                                    {skill.lessons.map(lesson => (
                                        <li key={lesson.id}>
                                            <StructureItem
                                                label={lesson.title || 'New Lesson'}
                                                icon="fa-tasks"
                                                isSelected={activeSelection.type === 'lesson' && activeSelection.lessonId === lesson.id}
                                                onClick={() => setActiveSelection({ type: 'lesson', skillId: skill.id, lessonId: lesson.id })}
                                            />
                                        </li>
                                    ))}
                                </ul>
                            </li>
                        ))}
                    </ul>
                     <button onClick={addSkill} className="w-full mt-4 text-left text-sm font-semibold text-gray-500 p-2 rounded-md hover:bg-gray-100 flex items-center gap-2">
                        <i className="fas fa-plus-circle"></i> Add Skill
                    </button>
                </div>
                
                {/* Right Panel: Editor */}
                <div className="col-span-8 bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
                    {renderEditor()}
                </div>
            </div>
        </div>
    );
};

const StructureItem: React.FC<{label: string, icon: string, isSelected: boolean, onClick: () => void}> = ({ label, icon, isSelected, onClick }) => (
    <button onClick={onClick} className={`w-full text-left flex items-center gap-3 p-2 rounded-md transition-colors text-sm font-medium ${isSelected ? 'bg-purple-50 text-purple-700' : 'text-gray-600 hover:bg-gray-100'}`}>
        <i className={`fas ${icon} w-4 text-center`}></i>
        <span className="truncate">{label}</span>
    </button>
);

const CourseEditor: React.FC<{course: Course, onUpdate: (field: keyof Course, value: any) => void}> = ({ course, onUpdate }) => (
    <div className="space-y-6">
        <h3 className="text-xl font-bold text-gray-800">Course Details</h3>
        <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
            <input type="text" value={course.title} onChange={e => onUpdate('title', e.target.value)} placeholder="e.g., Introduction to Python" className="w-full p-2 bg-gray-50 rounded-md border border-gray-300 focus:ring-purple-500 focus:border-purple-500"/>
        </div>
        <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea value={course.description} onChange={e => onUpdate('description', e.target.value)} placeholder="Describe what students will learn..." rows={4} className="w-full p-2 bg-gray-50 rounded-md border border-gray-300 focus:ring-purple-500 focus:border-purple-500"/>
        </div>
        <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Difficulty</label>
            <select value={course.difficulty} onChange={e => onUpdate('difficulty', e.target.value)} className="w-full p-2 bg-gray-50 rounded-md border border-gray-300 focus:ring-purple-500 focus:border-purple-500">
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
            </select>
        </div>
    </div>
);

const SkillEditor: React.FC<{skill: Skill, onUpdate: Function, onDelete: Function, onAddLesson: Function}> = ({ skill, onUpdate, onDelete, onAddLesson }) => (
    <div className="space-y-6">
        <div className="flex justify-between items-start">
            <div>
                 <h3 className="text-xl font-bold text-gray-800">Edit Skill</h3>
                 <p className="text-sm text-gray-500">A skill represents a topic, like 'Variables' or 'Loops'.</p>
            </div>
            <button onClick={() => onDelete(skill.id)} className="text-red-500 hover:text-red-700 font-semibold text-sm">Delete Skill</button>
        </div>
        <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Skill Title</label>
            <input type="text" value={skill.title} onChange={e => onUpdate(skill.id, 'title', e.target.value)} placeholder="e.g., Variables and Data Types" className="w-full p-2 bg-gray-50 rounded-md border border-gray-300"/>
        </div>
         <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea value={skill.description} onChange={e => onUpdate(skill.id, 'description', e.target.value)} placeholder="What this skill is about..." rows={3} className="w-full p-2 bg-gray-50 rounded-md border border-gray-300"/>
        </div>
        <div className="flex items-center gap-3">
            <input type="checkbox" id="isMilestone" checked={!!skill.isMilestone} onChange={e => onUpdate(skill.id, 'isMilestone', e.target.checked)} className="h-4 w-4 rounded text-purple-600 border-gray-300 focus:ring-purple-500"/>
            <label htmlFor="isMilestone" className="text-sm font-medium text-gray-700">Mark as Checkpoint/Milestone</label>
        </div>
        <hr/>
        <button onClick={() => onAddLesson(skill.id)} className="w-full mt-4 text-left text-sm font-semibold text-gray-500 p-2 rounded-md hover:bg-gray-100 flex items-center gap-2">
            <i className="fas fa-plus-circle"></i> Add Lesson to this Skill
        </button>
    </div>
);

const LessonEditor: React.FC<{lesson: Lesson, skillId: string, onUpdate: Function, onDelete: Function}> = ({ lesson, skillId, onUpdate, onDelete }) => {
    
    const handleQuestionChange = (questions: Question[]) => {
        onUpdate(skillId, lesson.id, 'questions', questions);
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-start">
                <div>
                    <h3 className="text-xl font-bold text-gray-800">Edit Lesson</h3>
                    <p className="text-sm text-gray-500">A lesson contains a set of questions for students to answer.</p>
                </div>
                <button onClick={() => onDelete(skillId, lesson.id)} className="text-red-500 hover:text-red-700 font-semibold text-sm">Delete Lesson</button>
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Lesson Title</label>
                <input type="text" value={lesson.title} onChange={e => onUpdate(skillId, lesson.id, 'title', e.target.value)} placeholder="e.g., Intro to Variables" className="w-full p-2 bg-gray-50 rounded-md border border-gray-300"/>
            </div>
             <hr />
            <QuestionManager questions={lesson.questions || []} onUpdate={handleQuestionChange} />
        </div>
    );
};

const QuestionManager: React.FC<{questions: Question[], onUpdate: (qs: Question[]) => void}> = ({ questions, onUpdate }) => {
    const [questionType, setQuestionType] = useState<QuestionType>('multiple-choice');
    const [currentQuestion, setCurrentQuestion] = useState('');
    const [options, setOptions] = useState(['', '', '', '']);
    const [correctAnswerIndex, setCorrectAnswerIndex] = useState<number | null>(null);
    const [fillInAnswer, setFillInAnswer] = useState('');
    const [error, setError] = useState('');

    const handleAddQuestion = () => {
        setError(''); // Reset error
        if (!currentQuestion.trim()) {
            setError('Please enter the question text.');
            return;
        }

        let newQuestion: Question;

        if (questionType === 'multiple-choice') {
            if (options.some(opt => !opt.trim())) {
                setError('Please fill out all four option fields.');
                return;
            }
            if (correctAnswerIndex === null) {
                setError('Please select the correct answer.');
                return;
            }
            newQuestion = {
                id: `q-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
                type: 'multiple-choice',
                question: currentQuestion,
                options: [...options],
                correctAnswer: options[correctAnswerIndex],
            };
        } else if (questionType === 'true-false') {
             if (correctAnswerIndex === null) {
                setError('Please select True or False as the correct answer.');
                return;
            }
             newQuestion = {
                id: `q-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
                type: 'true-false',
                question: currentQuestion,
                options: ['True', 'False'],
                correctAnswer: correctAnswerIndex === 0 ? 'True' : 'False',
            };
        } else {
            // Fill in the blank
            if (!fillInAnswer.trim()) {
                setError('Please provide the correct answer.');
                return;
            }
            newQuestion = {
                id: `q-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
                type: 'fill-in-the-blank',
                question: currentQuestion,
                options: [],
                correctAnswer: fillInAnswer.trim(),
            };
        }

        onUpdate([...questions, newQuestion]);

        // Reset form
        setCurrentQuestion('');
        setOptions(['', '', '', '']);
        setCorrectAnswerIndex(null);
        setFillInAnswer('');
    };

    const handleOptionChange = (index: number, value: string) => {
        const newOptions = [...options];
        newOptions[index] = value;
        setOptions(newOptions);
    };
    
    const removeQuestion = (questionId: string) => {
        onUpdate(questions.filter(q => q.id !== questionId));
    };

    return (
        <div className="space-y-6">
            <div className="space-y-4 p-4 border border-gray-200 rounded-md bg-gray-50/50">
                <h4 className="font-semibold">Add a New Question</h4>
                
                <div>
                     <label className="block text-xs font-medium text-gray-600 mb-1">Question Type</label>
                     <div className="flex gap-4">
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input type="radio" checked={questionType === 'multiple-choice'} onChange={() => setQuestionType('multiple-choice')} className="text-purple-600 focus:ring-purple-500" />
                            <span className="text-sm">Multiple Choice</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input type="radio" checked={questionType === 'true-false'} onChange={() => setQuestionType('true-false')} className="text-purple-600 focus:ring-purple-500" />
                            <span className="text-sm">True / False</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input type="radio" checked={questionType === 'fill-in-the-blank'} onChange={() => setQuestionType('fill-in-the-blank')} className="text-purple-600 focus:ring-purple-500" />
                            <span className="text-sm">Fill in the Blank</span>
                        </label>
                     </div>
                </div>

                <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Question Text</label>
                    <textarea value={currentQuestion} onChange={e => setCurrentQuestion(e.target.value)} placeholder="e.g., What is a variable?" rows={2} className="w-full p-2 text-sm bg-white rounded-md border border-gray-300" />
                </div>

                {questionType === 'multiple-choice' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {options.map((opt, i) => (
                            <div key={i} className="flex items-center gap-2">
                                <input type="radio" name="correct-answer" checked={correctAnswerIndex === i} onChange={() => setCorrectAnswerIndex(i)} className="form-radio h-5 w-5 text-green-600 focus:ring-green-500"/>
                                <input type="text" value={opt} onChange={e => handleOptionChange(i, e.target.value)} placeholder={`Option ${i + 1}`} className="w-full p-2 text-sm bg-white rounded-md border border-gray-300" />
                            </div>
                    ))}
                    </div>
                )}

                {questionType === 'true-false' && (
                     <div className="flex gap-6 mt-2">
                        <label className="flex items-center gap-2 p-3 bg-white border rounded-md cursor-pointer hover:bg-gray-50 w-full">
                            <input type="radio" name="correct-answer-tf" checked={correctAnswerIndex === 0} onChange={() => setCorrectAnswerIndex(0)} className="text-green-600 focus:ring-green-500 h-5 w-5" />
                            <span className="font-semibold text-gray-700">True</span>
                        </label>
                        <label className="flex items-center gap-2 p-3 bg-white border rounded-md cursor-pointer hover:bg-gray-50 w-full">
                            <input type="radio" name="correct-answer-tf" checked={correctAnswerIndex === 1} onChange={() => setCorrectAnswerIndex(1)} className="text-green-600 focus:ring-green-500 h-5 w-5" />
                            <span className="font-semibold text-gray-700">False</span>
                        </label>
                    </div>
                )}

                {questionType === 'fill-in-the-blank' && (
                    <div>
                         <label className="block text-xs font-medium text-gray-600 mb-1">Correct Answer</label>
                         <input type="text" value={fillInAnswer} onChange={e => setFillInAnswer(e.target.value)} placeholder="Type the exact answer here..." className="w-full p-2 text-sm bg-white rounded-md border border-gray-300" />
                         <p className="text-xs text-gray-500 mt-1">Answers will be checked case-insensitively.</p>
                    </div>
                )}

                 {error && <p className="text-sm text-red-600 mt-2">{error}</p>}
                 <button type="button" onClick={handleAddQuestion} className="bg-blue-500 text-white font-semibold py-2 px-4 rounded-lg hover:bg-blue-600 transition-colors text-sm mt-2">
                    Add Question to Lesson
                </button>
            </div>
            
             <div className="space-y-2">
                <h4 className="font-semibold text-gray-800">Added Questions ({questions.length})</h4>
                {questions.length === 0 && <p className="text-sm text-gray-500">No questions added yet.</p>}
                <ul className="space-y-2">
                    {questions.map((q, i) => (
                        <li key={q.id || i} className="flex justify-between items-center bg-gray-50 p-2 rounded-md border border-gray-200 text-sm">
                            <span className="text-gray-700 truncate">
                                <span className="font-bold text-xs uppercase bg-gray-200 px-2 py-0.5 rounded mr-2">{q.type === 'fill-in-the-blank' ? 'Blank' : q.type === 'true-false' ? 'T/F' : 'MC'}</span>
                                {i+1}. {q.question}
                            </span>
                            <button onClick={() => removeQuestion(q.id!)} className="text-red-500 hover:text-red-700 p-1"><i className="fas fa-trash-alt"></i></button>
                        </li>
                    ))}
                </ul>
            </div>

        </div>
    );
};

export default LessonCreatorView;
