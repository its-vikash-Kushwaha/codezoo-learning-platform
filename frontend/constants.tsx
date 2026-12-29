
import React from 'react';
import { Course, Achievement } from './types';

// SVG Icon Components
export const VariableIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M18 17H20V19H18V21H16V19H14V17H16V15H18V17ZM18 4.63V9H16V4.63L13.24 7.39L11.83 5.97L17 0.8L22.17 5.97L20.76 7.39L18 4.63ZM11 15.5V13H5V11H11V8.5L15 12L11 15.5Z" /></svg>
);

export const LoopIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M12 4V1L8 5L12 9V6C15.31 6 18 8.69 18 12C18 13.01 17.74 13.97 17.29 14.83L18.71 16.24C19.53 15.08 20 13.61 20 12C20 7.58 16.42 4 12 4ZM12 18C8.69 18 6 15.31 6 12C6 10.99 6.26 10.03 6.71 9.17L5.29 7.76C4.47 8.92 4 10.39 4 12C4 16.42 7.58 20 12 20V23L16 19L12 15V18Z" /></svg>
);

export const FunctionIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M18 13H15V10H13V13H10V15H13V18H15V15H18V13M6 4V6H13.59L4 16.59L5.41 18L17 6.41V10H19V4H6Z" /></svg>
);

export const ConditionIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L1 12H4V21H9V14H15V21H20V12H23L12 2M12 6.5C13.38 6.5 14.5 7.62 14.5 9C14.5 9.88 14.05 10.65 13.38 11.08L15 17H9L10.62 11.08C9.95 10.65 9.5 9.88 9.5 9C9.5 7.62 10.62 6.5 12 6.5Z" /></svg>
);

export const DataStructureIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M6 3H3V6H6V3M11 3H8V6H11V3M16 3H13V6H16V3M21 3H18V6H21V3M6 8H3V11H6V8M11 8H8V11H11V8M16 8H13V11H16V8M21 8H18V11H21V8M6 13H3V16H6V13M11 13H8V16H11V13M16 13H13V16H16V13M21 13H18V16H21V13M6 18H3V21H6V18M11 18H8V21H11V18M16 18H13V21H16V18M21 18H18V21H21V18Z" /></svg>
);

// Cute Rat Mascot "Squeaky"
export const RatMascot: React.FC<{ className?: string, emotion?: 'neutral' | 'happy' | 'sad' | 'excited' }> = ({ className, emotion = 'happy' }) => {
    const isHappy = emotion === 'happy' || emotion === 'excited';
    const isSad = emotion === 'sad';
    const isExcited = emotion === 'excited';

    // Rat Colors (Blue-Grey Theme)
    const c = {
        fur: '#94a3b8', // Slate-400
        furDark: '#64748b', // Slate-500
        furLight: '#cbd5e1', // Slate-300
        belly: '#f1f5f9', // Slate-100
        pink: '#fca5a5', // Rose-300 (Ears, Nose, Tail)
        pinkDark: '#f43f5e', // Rose-500
        eye: '#0f172a', // Slate-900
    };

    return (
        <svg className={className} viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
            <defs>
                 <linearGradient id="furGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor={c.furLight} /> 
                    <stop offset="100%" stopColor={c.fur} />
                </linearGradient>
                <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
                    <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#000000" floodOpacity="0.2"/>
                </filter>
            </defs>
            
            <g filter="url(#softShadow)">
                {/* --- TAIL (Behind Body) --- */}
                <path 
                    d="M 140 160 Q 180 170 190 140 Q 195 110 170 110" 
                    fill="none" 
                    stroke={c.pink} 
                    strokeWidth="8" 
                    strokeLinecap="round"
                />

                {/* --- BODY --- */}
                <g transform="translate(0, 10)">
                    {/* Main Shape */}
                    <path 
                        d="M 60 130 C 40 180, 160 180, 140 130 C 130 90, 70 90, 60 130 Z" 
                        fill="url(#furGradient)" 
                        stroke={c.furDark} 
                        strokeWidth="2"
                    />
                    
                    {/* Belly Patch */}
                    <ellipse cx="100" cy="145" rx="25" ry="30" fill={c.belly} />

                    {/* Feet */}
                    <ellipse cx="70" cy="175" rx="10" ry="6" fill={c.pink} />
                    <ellipse cx="130" cy="175" rx="10" ry="6" fill={c.pink} />
                </g>

                {/* --- HEAD --- */}
                <g transform="translate(0, 5)">
                     {/* Ears */}
                    <g transform={isSad ? "rotate(10, 50, 60)" : "rotate(-10, 50, 60)"}>
                         <circle cx="50" cy="60" r="30" fill={c.pink} stroke={c.furDark} strokeWidth="2"/>
                         <circle cx="50" cy="60" r="20" fill="#fecdd3" opacity="0.8"/>
                    </g>
                     <g transform={isSad ? "rotate(-10, 150, 60)" : "rotate(10, 150, 60)"}>
                         <circle cx="150" cy="60" r="30" fill={c.pink} stroke={c.furDark} strokeWidth="2"/>
                         <circle cx="150" cy="60" r="20" fill="#fecdd3" opacity="0.8"/>
                    </g>

                    {/* Head Shape */}
                    <path 
                        d="M 100 35 C 145 35, 155 85, 140 110 C 125 135, 75 135, 60 110 C 45 85, 55 35, 100 35 Z" 
                        fill="url(#furGradient)" 
                        stroke={c.furDark} 
                        strokeWidth="2"
                    />

                    {/* Eyes */}
                    {isExcited ? (
                         <g stroke={c.eye} strokeWidth="4" strokeLinecap="round" fill="none">
                            <path d="M 75 70 L 90 80 M 75 80 L 90 70" />
                            <path d="M 110 70 L 125 80 M 110 80 L 125 70" />
                         </g>
                    ) : isSad ? (
                         <g fill={c.eye}>
                             <circle cx="80" cy="80" r="5" />
                             <circle cx="120" cy="80" r="5" />
                             <path d="M 70 70 Q 80 65 90 70" stroke={c.eye} strokeWidth="2" fill="none"/>
                             <path d="M 110 70 Q 120 65 130 70" stroke={c.eye} strokeWidth="2" fill="none"/>
                             <path d="M 80 95 Q 75 90 75 100" stroke="#bae6fd" strokeWidth="2" opacity="0.6"/> {/* Tear */}
                         </g>
                    ) : (
                        <g>
                            {/* Left Eye */}
                            <circle cx="80" cy="75" r="8" fill={c.eye} />
                            <circle cx="82" cy="72" r="3" fill="white" />
                            
                            {/* Right Eye */}
                            <circle cx="120" cy="75" r="8" fill={c.eye} />
                            <circle cx="122" cy="72" r="3" fill="white" />
                        </g>
                    )}

                    {/* Snout Area */}
                    <ellipse cx="100" cy="100" rx="20" ry="12" fill={c.furLight} opacity="0.5" />
                    
                    {/* Nose */}
                    <circle cx="100" cy="98" r="8" fill={c.pinkDark} />
                    <circle cx="98" cy="96" r="2" fill="white" opacity="0.5" />

                    {/* Whiskers */}
                    <g stroke="#cbd5e1" strokeWidth="2" fill="none">
                        <path d="M 80 100 L 40 90" />
                        <path d="M 80 105 L 40 105" />
                        <path d="M 80 110 L 40 120" />
                        
                        <path d="M 120 100 L 160 90" />
                        <path d="M 120 105 L 160 105" />
                        <path d="M 120 110 L 160 120" />
                    </g>

                    {/* Mouth */}
                    <path d="M 92 110 Q 100 118 108 110" stroke={c.eye} strokeWidth="2" fill="none" strokeLinecap="round"/>
                    {/* Teeth */}
                    {(isHappy || isExcited) && (
                        <g fill="white" stroke={c.furDark} strokeWidth="0.5">
                            <rect x="95" y="110" width="4" height="6" rx="1" />
                            <rect x="101" y="110" width="4" height="6" rx="1" />
                        </g>
                    )}
                </g>

                 {/* --- ARMS --- */}
                 <g transform="translate(0, 10)">
                    {isSad ? (
                        // Arms Hanging
                        <>
                             <path d="M 70 130 Q 70 150 75 160" stroke={c.fur} strokeWidth="8" strokeLinecap="round" fill="none"/>
                             <path d="M 130 130 Q 130 150 125 160" stroke={c.fur} strokeWidth="8" strokeLinecap="round" fill="none"/>
                             <circle cx="75" cy="160" r="5" fill={c.pink} />
                             <circle cx="125" cy="160" r="5" fill={c.pink} />
                        </>
                    ) : (
                        // Happy/Waving
                        <>
                             {/* Left Arm (Waving) */}
                             <g transform="rotate(-30, 60, 130)">
                                 <path d="M 60 130 Q 40 120 35 110" stroke={c.fur} strokeWidth="8" strokeLinecap="round" fill="none"/>
                                 <circle cx="35" cy="110" r="6" fill={c.pink} />
                             </g>
                             
                             {/* Right Arm (By side) */}
                             <path d="M 140 130 Q 150 145 145 155" stroke={c.fur} strokeWidth="8" strokeLinecap="round" fill="none"/>
                             <circle cx="145" cy="155" r="6" fill={c.pink} />
                        </>
                    )}
                 </g>
            </g>
        </svg>
    );
};


export const ICONS: { [key: string]: React.FC<{ className?: string }> } = {
    VariableIcon,
    LoopIcon,
    FunctionIcon,
    ConditionIcon,
    DataStructureIcon,
};

export const INITIAL_COURSES: Course[] = [{
  id: 'python-basics',
  title: 'Python Basics',
  description: 'Learn foundational Python concepts from scratch.',
  icon: 'fa-book',
  age: '10+',
  difficulty: 'Beginner',
  lessonsCount: 10,
  duration: '1-2 weeks',
  color: 'blue',
  skills: [
    {
      id: 's1',
      title: 'Variables',
      description: 'Learn about variables and basic data types.',
      icon: VariableIcon,
      lessons: [{ 
          id: 'l1-1', 
          title: 'Intro to Variables',
          questions: [
              {
                  type: 'multiple-choice',
                  question: "How do you assign the number 10 to a variable named 'score'?",
                  options: ["score = 10", "10 = score", "let score = 10", "score := 10"],
                  correctAnswer: "score = 10",
              },
              {
                  type: 'multiple-choice',
                  question: "Which of these is a 'string' data type?",
                  options: ["50", '"Hello, Python!"', "True", "3.14"],
                  correctAnswer: '"Hello, Python!"',
              },
              {
                  type: 'multiple-choice',
                  question: "What will `print(x)` show if we run `x = 5` then `x = 7`?",
                  options: ["5", "7", "57", "Error"],
                  correctAnswer: "7",
              }
          ]
      },
      {
        id: 'l1-2',
        title: 'Data Types',
        questions: [
            {
                type: 'multiple-choice',
                question: "What is the data type of the value `12.5`?",
                options: ["Integer", "String", "Float", "Boolean"],
                correctAnswer: "Float",
            },
            {
                type: 'multiple-choice',
                question: "What is the data type of `True`?",
                options: ["String", "Boolean", "Integer", "None"],
                correctAnswer: "Boolean",
            },
            {
                type: 'multiple-choice',
                question: "Which function tells you the data type of a variable?",
                options: ["datatype()", "typeof()", "type()", "get_type()"],
                correctAnswer: "type()",
            }
        ]
      }],
    },
    {
      id: 's2',
      title: 'Logic',
      description: 'Use if/else to control program flow.',
      icon: ConditionIcon,
      lessons: [{ 
          id: 'l2-1', 
          title: 'Conditional Statements',
          questions: [
              {
                  type: 'multiple-choice',
                  question: "Which keyword is used for a condition if the `if` statement is false?",
                  options: ["or", "check", "else", "next"],
                  correctAnswer: "else",
              },
              {
                  type: 'multiple-choice',
                  question: "What does `==` mean in Python?",
                  options: ["Assignment", "Is equal to", "Is not equal to", "Greater than"],
                  correctAnswer: "Is equal to",
              },
              {
                  type: 'multiple-choice',
                  question: "What will this code print: `if 5 > 3: print('Hi') else: print('Bye')`",
                  options: ["Hi", "Bye", "Nothing", "Error"],
                  correctAnswer: "Hi",
              }
          ]
      }],
    },
    {
      id: 's3',
      title: 'Loops',
      description: 'Master for and while loops to repeat actions.',
      icon: LoopIcon,
      lessons: [{ 
          id: 'l3-1', 
          title: 'For Loops',
          questions: [
              {
                  type: 'multiple-choice',
                  question: "Which loop is best for iterating through a list of items?",
                  options: ["while loop", "if statement", "for loop", "function"],
                  correctAnswer: "for loop",
              },
              {
                  type: 'multiple-choice',
                  question: "What will `range(3)` produce?",
                  options: ["[0, 1, 2]", "[1, 2, 3]", "[0, 1, 2, 3]", "3"],
                  correctAnswer: "[0, 1, 2]",
              },
          ]
      }, {
        id: 'l3-2',
        title: 'While Loops',
        questions: [
            {
                type: 'multiple-choice',
                question: "How do you prevent a `while` loop from running forever?",
                options: ["Use the `stop` keyword", "Ensure the condition eventually becomes false", "Use a `for` loop instead", "There is no way to stop it"],
                correctAnswer: "Ensure the condition eventually becomes false",
            },
            {
                type: 'multiple-choice',
                question: "What is `i += 1` a shorthand for?",
                options: ["i = i - 1", "i = i * 1", "i = 1", "i = i + 1"],
                correctAnswer: "i = i + 1",
            },
        ]
      }],
    },
    {
      id: 's4',
      title: 'Checkpoint',
      description: 'Review your skills so far.',
      isMilestone: true,
      lessons: [{ 
          id: 'l4-1', 
          title: 'Skill Review',
          questions: [
               {
                  type: 'multiple-choice',
                  question: "What is the correct way to define a variable `name` with the value 'Coder'?",
                  options: ["name = 'Coder'", "let name = 'Coder'", "'Coder' = name", "variable name = 'Coder'"],
                  correctAnswer: "name = 'Coder'",
              },
              {
                  type: 'multiple-choice',
                  question: "Which statement will print 'Welcome' if `age` is 18 or more?",
                  options: ["if age >= 18: print('Welcome')", "if age > 18: print('Welcome')", "if age <= 18: print('Welcome')", "if age == 18: print('Welcome')"],
                  correctAnswer: "if age >= 18: print('Welcome')",
              },
              {
                  type: 'multiple-choice',
                  question: "How would you loop through a list called `colors`?",
                  options: ["for color in colors:", "while color in colors:", "loop color in colors:", "if color in colors:"],
                  correctAnswer: "for color in colors:",
              }
          ]
      }],
    },
    {
      id: 's5',
      title: 'Functions',
      description: 'Learn to define and call your own functions.',
      icon: FunctionIcon,
      lessons: [{ 
          id: 'l5-1', 
          title: 'Defining Functions',
          questions: [
              {
                  type: 'multiple-choice',
                  question: "Which keyword is used to create a function?",
                  options: ["function", "fun", "def", "create"],
                  correctAnswer: "def",
              },
              {
                  type: 'multiple-choice',
                  question: "What is the purpose of the `return` keyword in a function?",
                  options: ["To print a value", "To stop the function", "To send a value back from the function", "To get user input"],
                  correctAnswer: "To send a value back from the function",
              }
          ]
      }],
    },
    {
        id: 's6',
        title: 'Data Structures',
        description: 'Get introduced to lists and dictionaries.',
        icon: DataStructureIcon,
        lessons: [{ 
            id: 'l6-1', 
            title: 'Working with Lists',
            questions: [
                {
                    type: 'multiple-choice',
                    question: "How do you create an empty list named `items`?",
                    options: ["items = ()", "items = {}", "items = []", "items = list()"],
                    correctAnswer: "items = []",
                },
                {
                    type: 'multiple-choice',
                    question: "How do you get the first item from a list called `my_list`?",
                    options: ["my_list[1]", "my_list.first()", "my_list[0]", "my_list.get(0)"],
                    correctAnswer: "my_list[0]",
                },
                {
                    type: 'multiple-choice',
                    question: "Which method adds an item to the end of a list?",
                    options: [".add()", ".push()", ".insert()", ".append()"],
                    correctAnswer: ".append()",
                }
            ]
        }],
    },
  ],
},
{
  id: 'scratch-games',
  title: 'Create Games with Scratch',
  description: 'Build fun games and animations using visual programming.',
  icon: 'fa-gamepad',
  age: '8-12',
  difficulty: 'Intermediate',
  lessonsCount: 20,
  duration: '2 weeks',
  color: 'purple',
  skills: [
     {
      id: 'g1',
      title: 'Sprites',
      description: 'Learn about sprites and movement.',
      icon: VariableIcon,
      lessons: [{ id: 'gl1-1', title: 'Intro to Sprites' }],
    },
    {
      id: 'g2',
      title: 'Events',
      description: 'Trigger actions with events.',
      icon: ConditionIcon,
      lessons: [{ id: 'gl2-1', title: 'Click Events' }],
    },
  ]
}
];

export const ACHIEVEMENTS: Achievement[] = [
    { id: 'ach_first_step', title: 'First Coder', description: 'Completed your first lesson!', icon: 'fas fa-shoe-prints', check: (data) => Object.values(data.completedSkills).flat().length >= 1 },
    { id: 'ach_quick_learner', title: 'Loop Master', description: 'Mastered for loops', icon: 'fas fa-brain', check: (data) => data.points >= 50 },
    { id: 'ach_dedicated', title: 'Problem Solver', description: 'Solved 10 coding challenges', icon: 'fas fa-medal', check: (data) => Object.values(data.completedSkills).some(skills => skills.length >= 3) },
    { id: 'ach_unstoppable', title: 'Unstoppable', description: 'Earn 200 points.', icon: 'fas fa-rocket', check: (data) => data.points >= 200 },
    { id: 'ach_python_initiate', title: 'Python Initiate', description: 'Complete the entire Python Basics course.', icon: 'fab fa-python', check: (data) => (data.completedSkills['python-basics'] || []).length >= 5 },
];
