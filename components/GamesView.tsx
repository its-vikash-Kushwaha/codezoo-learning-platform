
import React, { useState, useEffect, useCallback, useRef } from 'react';

// ─── Types ────────────────────────────────────────────────────────────────────

type GameId = 'menu' | 'sequence' | 'bughunt' | 'binary' | 'vault' | 'loophero';

interface GameMeta {
    id: GameId;
    title: string;
    emoji: string;
    tagline: string;
    description: string;
    color: string;     // Tailwind bg class
    border: string;    // Tailwind border class
    textColor: string; // Tailwind text class
    difficulty: 'Easy' | 'Medium' | 'Hard';
    skill: string;
}

const GAMES: GameMeta[] = [
    {
        id: 'sequence',
        title: 'Code Sequence',
        emoji: '🔢',
        tagline: 'Order matters!',
        description: 'Drag the code blocks into the correct order to make the program run.',
        color: 'bg-violet-500',
        border: 'border-violet-600',
        textColor: 'text-violet-600',
        difficulty: 'Easy',
        skill: 'Algorithms',
    },
    {
        id: 'bughunt',
        title: 'Bug Hunt',
        emoji: '🐛',
        tagline: 'Squash that bug!',
        description: 'Find the line of code with the bug and click to fix it before time runs out.',
        color: 'bg-rose-500',
        border: 'border-rose-600',
        textColor: 'text-rose-600',
        difficulty: 'Medium',
        skill: 'Debugging',
    },
    {
        id: 'binary',
        title: 'Binary Blaster',
        emoji: '💡',
        tagline: 'Think in 1s and 0s!',
        description: 'Convert decimal numbers to binary or binary to decimal, as fast as you can!',
        color: 'bg-amber-500',
        border: 'border-amber-600',
        textColor: 'text-amber-600',
        difficulty: 'Medium',
        skill: 'Number Systems',
    },
    {
        id: 'vault',
        title: 'Variable Vault',
        emoji: '🧩',
        tagline: 'Remember the values!',
        description: 'Match each variable name to its correct value in this memory-style card game.',
        color: 'bg-teal-500',
        border: 'border-teal-600',
        textColor: 'text-teal-600',
        difficulty: 'Easy',
        skill: 'Variables',
    },
    {
        id: 'loophero',
        title: 'Loop Hero',
        emoji: '➰',
        tagline: 'How many times will it loop?',
        description: 'Read the loop code and tap the exact number of times it will run.',
        color: 'bg-sky-500',
        border: 'border-sky-600',
        textColor: 'text-sky-600',
        difficulty: 'Hard',
        skill: 'Loops',
    },
];

// ─── Shared helper components ──────────────────────────────────────────────────

const Badge: React.FC<{ text: string; color?: string }> = ({ text, color = 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-300' }) => (
    <span className={`text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-0.5 rounded-full ${color}`}>{text}</span>
);

const ScoreBanner: React.FC<{ score: number; best: number; label?: string }> = ({ score, best, label = 'Score' }) => (
    <div className="flex items-center justify-between mb-6 bg-slate-50 dark:bg-slate-800 rounded-2xl px-5 py-3 border border-slate-200 dark:border-slate-700">
        <div className="text-center">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{label}</p>
            <p className="text-3xl font-black text-slate-800 dark:text-white">{score}</p>
        </div>
        <div className="text-4xl select-none">🏆</div>
        <div className="text-center">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Best</p>
            <p className="text-3xl font-black text-green-500">{best}</p>
        </div>
    </div>
);

const BackButton: React.FC<{ onBack: () => void }> = ({ onBack }) => (
    <button
        onClick={onBack}
        className="flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors mb-6 group"
    >
        <i className="fas fa-arrow-left group-hover:-translate-x-1 transition-transform"></i> All Games
    </button>
);

const ResultOverlay: React.FC<{ win: boolean; message: string; onRetry: () => void; onBack: () => void }> = ({ win, message, onRetry, onBack }) => (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-8 shadow-2xl max-w-sm w-full text-center border-b-8 border-slate-200 dark:border-slate-700 animate-bounce-once">
            <div className="text-7xl mb-4">{win ? '🎉' : '😅'}</div>
            <h3 className="text-2xl font-black text-slate-800 dark:text-white mb-2">{win ? 'Awesome!' : 'Oh no!'}</h3>
            <p className="text-slate-500 dark:text-slate-400 font-semibold mb-6">{message}</p>
            <div className="flex gap-3">
                <button onClick={onRetry} className="flex-1 bg-green-500 hover:bg-green-400 text-white font-extrabold py-3 rounded-xl border-b-4 border-green-700 active:border-b-0 active:translate-y-1 transition-all">
                    Play Again
                </button>
                <button onClick={onBack} className="flex-1 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-white font-bold py-3 rounded-xl transition-all">
                    Menu
                </button>
            </div>
        </div>
    </div>
);

// ─── GAME 1: Code Sequence ────────────────────────────────────────────────────

const sequenceLevels = [
    {
        prompt: 'Print "Hello, World!" — put the steps in order:',
        blocks: ['Start the program', 'Print "Hello, World!"', 'End the program'],
        correct: [0, 1, 2],
    },
    {
        prompt: 'Make a sandwich — order the cooking steps:',
        blocks: ['Put filling between slices', 'Get two slices of bread', 'Eat the sandwich', 'Press the slices together'],
        correct: [1, 0, 3, 2],
    },
    {
        prompt: 'Find the maximum number in a list:',
        blocks: ['Return the maximum value', 'Set max = first number', 'Compare each number to max', 'Loop through the list'],
        correct: [1, 3, 2, 0],
    },
];

const CodeSequenceGame: React.FC<{ onBack: () => void }> = ({ onBack }) => {
    const [level, setLevel] = useState(0);
    const [items, setItems] = useState<number[]>([]);
    const [dragging, setDragging] = useState<number | null>(null);
    const [score, setScore] = useState(0);
    const [best, setBest] = useState(() => Number(localStorage.getItem('seq_best') || 0));
    const [result, setResult] = useState<null | 'win' | 'lose'>(null);
    const [shake, setShake] = useState(false);

    const lvl = sequenceLevels[level];

    const init = useCallback((lv: number) => {
        const l = sequenceLevels[lv];
        const shuffled = l.correct.slice().sort(() => Math.random() - 0.5);
        setItems(shuffled);
        setResult(null);
    }, []);

    useEffect(() => { init(level); }, [level, init]);

    const checkAnswer = () => {
        const isCorrect = items.every((v, i) => v === lvl.correct[i]);
        if (isCorrect) {
            const newScore = score + 10 * (level + 1);
            setScore(newScore);
            if (newScore > best) { setBest(newScore); localStorage.setItem('seq_best', String(newScore)); }
            if (level + 1 < sequenceLevels.length) {
                setLevel(l => l + 1);
            } else {
                setResult('win');
            }
        } else {
            setShake(true);
            setTimeout(() => setShake(false), 600);
        }
    };

    const moveItem = (from: number, to: number) => {
        const arr = [...items];
        const [removed] = arr.splice(from, 1);
        arr.splice(to, 0, removed);
        setItems(arr);
    };

    const handleDragStart = (idx: number) => setDragging(idx);
    const handleDrop = (idx: number) => {
        if (dragging !== null && dragging !== idx) moveItem(dragging, idx);
        setDragging(null);
    };

    const retry = () => { setScore(0); setLevel(0); setResult(null); };

    return (
        <div className="max-w-lg mx-auto">
            <BackButton onBack={onBack} />
            <ScoreBanner score={score} best={best} />

            <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-xl border border-slate-200 dark:border-slate-700">
                <div className="flex items-center gap-3 mb-4">
                    <span className="text-3xl">🔢</span>
                    <div>
                        <h2 className="text-xl font-black text-slate-800 dark:text-white">Code Sequence</h2>
                        <Badge text={`Level ${level + 1} / ${sequenceLevels.length}`} color="bg-violet-100 text-violet-600 dark:bg-violet-900/30 dark:text-violet-400" />
                    </div>
                </div>

                <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-4 bg-violet-50 dark:bg-violet-900/20 rounded-xl p-3 border border-violet-100 dark:border-violet-800">
                    {lvl.prompt}
                </p>

                <div className={`space-y-2 mb-5 transition-all ${shake ? 'animate-wiggle' : ''}`}>
                    {items.map((blockIdx, i) => (
                        <div
                            key={blockIdx}
                            draggable
                            onDragStart={() => handleDragStart(i)}
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={() => handleDrop(i)}
                            className={`flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-700 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl cursor-grab active:cursor-grabbing transition-all hover:border-violet-400 hover:bg-violet-50 dark:hover:bg-violet-900/20 select-none ${dragging === i ? 'opacity-40 scale-95' : 'opacity-100'}`}
                        >
                            <span className="text-xs font-black text-slate-300 dark:text-slate-500 w-5 text-center">{i + 1}</span>
                            <i className="fas fa-grip-vertical text-slate-300 dark:text-slate-500"></i>
                            <span className="text-sm font-bold text-slate-700 dark:text-white">{lvl.blocks[blockIdx]}</span>
                        </div>
                    ))}
                </div>

                <button
                    onClick={checkAnswer}
                    className="w-full bg-violet-500 hover:bg-violet-400 text-white font-extrabold py-3 rounded-xl border-b-4 border-violet-700 active:border-b-0 active:translate-y-1 transition-all uppercase tracking-wider"
                >
                    ✅ Check Order
                </button>
            </div>

            {result === 'win' && <ResultOverlay win message="You ordered all levels! Amazing job!" onRetry={retry} onBack={onBack} />}
        </div>
    );
};

// ─── GAME 2: Bug Hunt ─────────────────────────────────────────────────────────

const bugChallenges = [
    {
        code: ['x = 5', 'y = 10', 'print(x + z)', 'print("Done")'],
        bugLine: 2,
        explanation: '"z" was never defined! It should be "y".',
    },
    {
        code: ['for i in range(5):', '    print(i)', 'print("Loop finished"', 'print("Bye!")'],
        bugLine: 2,
        explanation: 'Missing closing parenthesis ) on print().',
    },
    {
        code: ['name = "Alice"', 'age = 10', 'if age > 18:', '    print("Can vote")', 'print(Done)'],
        bugLine: 4,
        explanation: '"Done" must be a string with quotes: print("Done").',
    },
    {
        code: ['numbers = [1, 2, 3, 4, 5]', 'total = 0', 'for n in numbers:', '    total =+ n', 'print(total)'],
        bugLine: 3,
        explanation: '"=+" should be "+=" to add to total, not reset it.',
    },
];

const BugHuntGame: React.FC<{ onBack: () => void }> = ({ onBack }) => {
    const [idx, setIdx] = useState(() => Math.floor(Math.random() * bugChallenges.length));
    const [selected, setSelected] = useState<number | null>(null);
    const [feedback, setFeedback] = useState('');
    const [score, setScore] = useState(0);
    const [best, setBest] = useState(() => Number(localStorage.getItem('bug_best') || 0));
    const [timeLeft, setTimeLeft] = useState(30);
    const [gameOver, setGameOver] = useState(false);
    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

    const challenge = bugChallenges[idx];

    const startTimer = useCallback(() => {
        if (timerRef.current) clearInterval(timerRef.current);
        timerRef.current = setInterval(() => {
            setTimeLeft(t => {
                if (t <= 1) {
                    clearInterval(timerRef.current!);
                    setGameOver(true);
                    return 0;
                }
                return t - 1;
            });
        }, 1000);
    }, []);

    useEffect(() => {
        startTimer();
        return () => { if (timerRef.current) clearInterval(timerRef.current); };
    }, [idx, startTimer]);

    const handleSelect = (lineIdx: number) => {
        if (selected !== null || gameOver) return;
        setSelected(lineIdx);
        if (lineIdx === challenge.bugLine) {
            const newScore = score + Math.max(5, timeLeft);
            setScore(newScore);
            if (newScore > best) { setBest(newScore); localStorage.setItem('bug_best', String(newScore)); }
            setFeedback('🎉 Correct! ' + challenge.explanation);
            if (timerRef.current) clearInterval(timerRef.current);
            setTimeout(nextChallenge, 2200);
        } else {
            setFeedback('❌ That\'s not the bug. Look more carefully!');
        }
    };

    const nextChallenge = () => {
        setSelected(null);
        setFeedback('');
        setTimeLeft(30);
        setGameOver(false);
        setIdx(Math.floor(Math.random() * bugChallenges.length));
    };

    const retry = () => { setScore(0); setSelected(null); setFeedback(''); setTimeLeft(30); setGameOver(false); setIdx(Math.floor(Math.random() * bugChallenges.length)); };

    const timerColor = timeLeft > 15 ? 'text-green-500' : timeLeft > 7 ? 'text-amber-500' : 'text-rose-500';

    return (
        <div className="max-w-lg mx-auto">
            <BackButton onBack={onBack} />
            <ScoreBanner score={score} best={best} />

            <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-xl border border-slate-200 dark:border-slate-700">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                        <span className="text-3xl">🐛</span>
                        <div>
                            <h2 className="text-xl font-black text-slate-800 dark:text-white">Bug Hunt</h2>
                            <Badge text="Click the buggy line" color="bg-rose-100 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400" />
                        </div>
                    </div>
                    <div className={`text-3xl font-black ${timerColor} tabular-nums`}>{timeLeft}s</div>
                </div>

                {/* Timer bar */}
                <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full mb-5 overflow-hidden">
                    <div
                        className={`h-full rounded-full transition-all duration-1000 ${timeLeft > 15 ? 'bg-green-500' : timeLeft > 7 ? 'bg-amber-500' : 'bg-rose-500'}`}
                        style={{ width: `${(timeLeft / 30) * 100}%` }}
                    />
                </div>

                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">One line has a bug. Tap it!</p>

                <div className="font-mono space-y-1 mb-4">
                    {challenge.code.map((line, i) => {
                        let cls = 'px-4 py-2.5 rounded-xl text-sm cursor-pointer border-2 transition-all select-none ';
                        if (selected === i && i === challenge.bugLine) cls += 'bg-green-100 border-green-400 text-green-800 dark:bg-green-900/40 dark:border-green-600 dark:text-green-300';
                        else if (selected === i) cls += 'bg-rose-100 border-rose-400 text-rose-800 dark:bg-rose-900/40 dark:border-rose-600 dark:text-rose-300 animate-wiggle';
                        else if (selected !== null && i === challenge.bugLine) cls += 'bg-green-50 border-green-300 text-green-700 dark:bg-green-900/20 dark:border-green-700 dark:text-green-400';
                        else cls += 'bg-slate-50 border-transparent dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:border-rose-300 hover:bg-rose-50 dark:hover:bg-rose-900/20';
                        return (
                            <div key={i} className={cls} onClick={() => handleSelect(i)}>
                                <span className="text-slate-300 dark:text-slate-500 mr-3 select-none">{i + 1}</span>
                                {line}
                            </div>
                        );
                    })}
                </div>

                {feedback && (
                    <div className={`text-sm font-bold p-3 rounded-xl border ${feedback.startsWith('🎉') ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-700 dark:text-green-300' : 'bg-rose-50 dark:bg-rose-900/20 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'}`}>
                        {feedback}
                    </div>
                )}
            </div>

            {gameOver && <ResultOverlay win={false} message={`Time's up! The bug was on line ${challenge.bugLine + 1}: ${challenge.explanation}`} onRetry={retry} onBack={onBack} />}
        </div>
    );
};

// ─── GAME 3: Binary Blaster ───────────────────────────────────────────────────

function decToBin(n: number) { return n.toString(2); }

const BinaryBlasterGame: React.FC<{ onBack: () => void }> = ({ onBack }) => {
    const [mode, setMode] = useState<'dtb' | 'btd'>('dtb'); // decimal-to-binary or binary-to-decimal
    const [question, setQuestion] = useState(0);
    const [answer, setAnswer] = useState('');
    const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
    const [score, setScore] = useState(0);
    const [best, setBest] = useState(() => Number(localStorage.getItem('bin_best') || 0));
    const [streak, setStreak] = useState(0);

    const newQuestion = useCallback(() => {
        setAnswer('');
        setFeedback(null);
        const newMode = Math.random() > 0.5 ? 'dtb' : 'btd';
        setMode(newMode);
        setQuestion(newMode === 'dtb' ? Math.floor(Math.random() * 64) + 1 : Math.floor(Math.random() * 64) + 1);
    }, []);

    useEffect(() => { newQuestion(); }, [newQuestion]);

    const check = () => {
        const userAns = answer.trim();
        // mode 'dtb': show decimal, user types binary. mode 'btd': show binary, user types decimal.
        const realCorrect = mode === 'dtb' ? decToBin(question) : String(question);
        const correct = userAns === realCorrect;
        setFeedback(correct ? 'correct' : 'wrong');

        if (correct) {
            const newScore = score + 10 + streak * 5;
            const newStreak = streak + 1;
            setScore(newScore);
            setStreak(newStreak);
            if (newScore > best) { setBest(newScore); localStorage.setItem('bin_best', String(newScore)); }
            setTimeout(newQuestion, 1000);
        } else {
            setStreak(0);
            setTimeout(newQuestion, 1800);
        }
    };

    const displayQuestion = mode === 'dtb' ? String(question) : decToBin(question);
    const questionLabel = mode === 'dtb' ? 'Convert to BINARY' : 'Convert to DECIMAL';
    const placeholder = mode === 'dtb' ? 'e.g. 1010' : 'e.g. 10';

    return (
        <div className="max-w-lg mx-auto">
            <BackButton onBack={onBack} />
            <ScoreBanner score={score} best={best} label="Points" />

            <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-xl border border-slate-200 dark:border-slate-700">
                <div className="flex items-center gap-3 mb-6">
                    <span className="text-3xl">💡</span>
                    <div>
                        <h2 className="text-xl font-black text-slate-800 dark:text-white">Binary Blaster</h2>
                        {streak > 1 && <Badge text={`🔥 ${streak}x streak!`} color="bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400" />}
                    </div>
                </div>

                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">{questionLabel}</p>
                <div className="text-5xl font-black text-center py-6 bg-amber-50 dark:bg-amber-900/20 rounded-2xl border-2 border-amber-200 dark:border-amber-800 mb-6 font-mono text-amber-600 dark:text-amber-400 tracking-widest">
                    {displayQuestion}
                </div>

                <input
                    type="text"
                    value={answer}
                    onChange={e => { setAnswer(e.target.value); setFeedback(null); }}
                    onKeyDown={e => e.key === 'Enter' && answer && check()}
                    placeholder={placeholder}
                    className={`w-full px-4 py-4 text-xl font-mono font-bold text-center bg-slate-50 dark:bg-slate-700 border-2 rounded-xl outline-none transition-all mb-4 dark:text-white ${feedback === 'correct' ? 'border-green-400 bg-green-50 dark:bg-green-900/20' : feedback === 'wrong' ? 'border-rose-400 bg-rose-50 dark:bg-rose-900/20' : 'border-slate-200 dark:border-slate-600 focus:border-amber-400'}`}
                    autoFocus
                />

                {feedback && (
                    <p className={`text-center text-sm font-bold mb-4 ${feedback === 'correct' ? 'text-green-500' : 'text-rose-500'}`}>
                        {feedback === 'correct' ? '✅ Correct!' : `❌ Wrong! ${mode === 'dtb' ? decToBin(question) : String(question)} was the answer.`}
                    </p>
                )}

                <button
                    onClick={check}
                    disabled={!answer}
                    className="w-full bg-amber-500 hover:bg-amber-400 disabled:bg-slate-200 dark:disabled:bg-slate-700 disabled:cursor-not-allowed text-white disabled:text-slate-400 font-extrabold py-3 rounded-xl border-b-4 border-amber-700 disabled:border-slate-300 active:border-b-0 active:translate-y-1 transition-all uppercase tracking-wider"
                >
                    Blast It! ⚡
                </button>

                <div className="mt-4 text-center">
                    <p className="text-xs text-slate-400 font-semibold">Tip: Press <kbd className="bg-slate-100 dark:bg-slate-700 px-1.5 py-0.5 rounded text-slate-600 dark:text-slate-300 font-mono text-xs">Enter</kbd> to check your answer</p>
                </div>
            </div>
        </div>
    );
};

// ─── GAME 4: Variable Vault (Memory Match) ────────────────────────────────────

const vaultPairs = [
    { variable: 'name', value: '"Alice"' },
    { variable: 'age', value: '10' },
    { variable: 'score', value: '9000' },
    { variable: 'isHappy', value: 'True' },
    { variable: 'color', value: '"blue"' },
    { variable: 'pi', value: '3.14' },
];

interface VaultCard {
    id: number;
    text: string;
    pairId: number;
    type: 'var' | 'val';
    flipped: boolean;
    matched: boolean;
}

const VariableVaultGame: React.FC<{ onBack: () => void }> = ({ onBack }) => {
    const [cards, setCards] = useState<VaultCard[]>([]);
    const [selected, setSelected] = useState<number[]>([]);
    const [moves, setMoves] = useState(0);
    const [matches, setMatches] = useState(0);
    const [best, setBest] = useState(() => Number(localStorage.getItem('vault_best') || Infinity));
    const [gameOver, setGameOver] = useState(false);

    const init = useCallback(() => {
        const pairs = vaultPairs.sort(() => Math.random() - 0.5).slice(0, 5);
        const deck: VaultCard[] = [];
        pairs.forEach((p, i) => {
            deck.push({ id: i * 2, text: p.variable, pairId: i, type: 'var', flipped: false, matched: false });
            deck.push({ id: i * 2 + 1, text: p.value, pairId: i, type: 'val', flipped: false, matched: false });
        });
        setCards(deck.sort(() => Math.random() - 0.5));
        setSelected([]);
        setMoves(0);
        setMatches(0);
        setGameOver(false);
    }, []);

    useEffect(() => { init(); }, [init]);

    const flip = (id: number) => {
        if (selected.length === 2) return;
        const card = cards.find(c => c.id === id);
        if (!card || card.flipped || card.matched) return;

        const newCards = cards.map(c => c.id === id ? { ...c, flipped: true } : c);
        setCards(newCards);
        const newSelected = [...selected, id];
        setSelected(newSelected);

        if (newSelected.length === 2) {
            setMoves(m => m + 1);
            const [a, b] = newSelected.map(sid => newCards.find(c => c.id === sid)!);
            if (a.pairId === b.pairId && a.type !== b.type) {
                const final = newCards.map(c => newSelected.includes(c.id) ? { ...c, matched: true } : c);
                setCards(final);
                setSelected([]);
                const newMatches = matches + 1;
                setMatches(newMatches);
                if (newMatches === 5) {
                    const m = moves + 1;
                    if (m < best) { setBest(m); localStorage.setItem('vault_best', String(m)); }
                    setGameOver(true);
                }
            } else {
                setTimeout(() => {
                    setCards(prev => prev.map(c => newSelected.includes(c.id) ? { ...c, flipped: false } : c));
                    setSelected([]);
                }, 1000);
            }
        }
    };

    return (
        <div className="max-w-lg mx-auto">
            <BackButton onBack={onBack} />
            <div className="flex items-center justify-between mb-6 bg-slate-50 dark:bg-slate-800 rounded-2xl px-5 py-3 border border-slate-200 dark:border-slate-700">
                <div className="text-center">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Moves</p>
                    <p className="text-3xl font-black text-slate-800 dark:text-white">{moves}</p>
                </div>
                <div className="text-4xl select-none">🧩</div>
                <div className="text-center">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Best</p>
                    <p className="text-3xl font-black text-teal-500">{best === Infinity ? '—' : best}</p>
                </div>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-xl border border-slate-200 dark:border-slate-700">
                <div className="flex items-center gap-3 mb-4">
                    <span className="text-3xl">🧩</span>
                    <div>
                        <h2 className="text-xl font-black text-slate-800 dark:text-white">Variable Vault</h2>
                        <Badge text={`${matches} / 5 matched`} color="bg-teal-100 text-teal-600 dark:bg-teal-900/30 dark:text-teal-400" />
                    </div>
                </div>

                <p className="text-xs text-slate-400 font-semibold mb-4">Match each variable name to its value!</p>

                <div className="grid grid-cols-4 gap-2">
                    {cards.map(card => (
                        <button
                            key={card.id}
                            onClick={() => flip(card.id)}
                            className={`aspect-square rounded-xl font-bold text-xs transition-all duration-300 flex items-center justify-center p-1 border-2 ${card.matched
                                ? 'bg-teal-100 dark:bg-teal-900/40 border-teal-400 text-teal-700 dark:text-teal-300 cursor-default scale-95'
                                : card.flipped
                                    ? card.type === 'var'
                                        ? 'bg-teal-500 border-teal-600 text-white scale-105'
                                        : 'bg-sky-500 border-sky-600 text-white scale-105'
                                    : 'bg-slate-100 dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-100 dark:text-slate-700 hover:bg-teal-100 dark:hover:bg-teal-900/30 hover:border-teal-300 cursor-pointer'
                                }`}
                        >
                            <span className={`transition-all duration-300 font-mono ${card.flipped || card.matched ? 'opacity-100' : 'opacity-0'}`}>
                                {card.text}
                            </span>
                        </button>
                    ))}
                </div>

                <div className="flex gap-2 mt-4">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400"><div className="w-3 h-3 rounded bg-teal-500"></div>Variable</div>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400"><div className="w-3 h-3 rounded bg-sky-500"></div>Value</div>
                </div>
            </div>

            {gameOver && <ResultOverlay win message={`You matched all pairs in ${moves} moves!${moves <= 6 ? ' 🌟 Perfect score!' : ''}`} onRetry={init} onBack={onBack} />}
        </div>
    );
};

// ─── GAME 5: Loop Hero ────────────────────────────────────────────────────────

const loopChallenges = [
    { code: 'for i in range(5):\n    print(i)', answer: 5, hint: 'range(5) goes 0,1,2,3,4' },
    { code: 'for i in range(2, 8):\n    print(i)', answer: 6, hint: 'range(2,8) starts at 2, stops before 8' },
    { code: 'i = 0\nwhile i < 4:\n    i += 1', answer: 4, hint: 'i goes 0→1→2→3→4, loop ends at 4' },
    { code: 'for i in range(0, 10, 2):\n    print(i)', answer: 5, hint: 'range(0,10,2) → 0,2,4,6,8 = 5 items' },
    { code: 'for i in range(3):\n    for j in range(3):\n        print(i, j)', answer: 9, hint: '3 × 3 = 9 inner iterations' },
    { code: 'i = 10\nwhile i > 0:\n    i -= 3', answer: 4, hint: 'i: 10→7→4→1→-2 stops, 4 loops' },
];

const LoopHeroGame: React.FC<{ onBack: () => void }> = ({ onBack }) => {
    const [idx, setIdx] = useState(0);
    const [guess, setGuess] = useState<number | null>(null);
    const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
    const [score, setScore] = useState(0);
    const [best, setBest] = useState(() => Number(localStorage.getItem('loop_best') || 0));
    const [streak, setStreak] = useState(0);
    const [showHint, setShowHint] = useState(false);

    const challenge = loopChallenges[idx];

    const selectGuess = (n: number) => {
        if (feedback) return;
        setGuess(n);
        const correct = n === challenge.answer;
        setFeedback(correct ? 'correct' : 'wrong');
        if (correct) {
            const bonus = showHint ? 5 : 10;
            const newScore = score + bonus + streak * 3;
            const newStreak = streak + 1;
            setScore(newScore);
            setStreak(newStreak);
            if (newScore > best) { setBest(newScore); localStorage.setItem('loop_best', String(newScore)); }
        } else {
            setStreak(0);
        }
        setTimeout(() => {
            setFeedback(null);
            setGuess(null);
            setShowHint(false);
            setIdx(i => (i + 1) % loopChallenges.length);
        }, 1800);
    };

    // Generate answer choices: correct + 3 distractors
    const choices = Array.from(new Set([
        challenge.answer,
        challenge.answer + 1,
        Math.max(1, challenge.answer - 1),
        challenge.answer + 2,
        Math.max(1, challenge.answer - 2),
    ])).slice(0, 4).sort(() => Math.random() - 0.5);

    const retry = () => { setScore(0); setStreak(0); setIdx(0); setGuess(null); setFeedback(null); setShowHint(false); };

    return (
        <div className="max-w-lg mx-auto">
            <BackButton onBack={onBack} />
            <ScoreBanner score={score} best={best} />

            <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-xl border border-slate-200 dark:border-slate-700">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                        <span className="text-3xl">➰</span>
                        <div>
                            <h2 className="text-xl font-black text-slate-800 dark:text-white">Loop Hero</h2>
                            {streak > 1 && <Badge text={`🔥 ${streak}x streak!`} color="bg-sky-100 text-sky-600 dark:bg-sky-900/30 dark:text-sky-400" />}
                        </div>
                    </div>
                    <Badge text={`${idx + 1}/${loopChallenges.length}`} color="bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-300" />
                </div>

                <p className="text-sm font-bold text-slate-500 dark:text-slate-400 mb-3">How many times will this loop run?</p>

                <pre className="bg-slate-900 text-green-400 rounded-2xl p-4 text-sm font-mono mb-5 overflow-x-auto whitespace-pre-wrap border border-green-900">
                    {challenge.code}
                </pre>

                {showHint && (
                    <div className="bg-sky-50 dark:bg-sky-900/20 border border-sky-200 dark:border-sky-800 rounded-xl p-3 text-sm font-semibold text-sky-700 dark:text-sky-300 mb-4">
                        💡 Hint: {challenge.hint}
                    </div>
                )}

                <div className="grid grid-cols-2 gap-3 mb-4">
                    {choices.map(n => {
                        let cls = 'py-4 rounded-xl font-black text-2xl border-b-4 transition-all active:border-b-0 active:translate-y-1 ';
                        if (guess === n) {
                            cls += feedback === 'correct'
                                ? 'bg-green-500 border-green-700 text-white scale-105'
                                : 'bg-rose-500 border-rose-700 text-white animate-wiggle';
                        } else if (feedback && n === challenge.answer) {
                            cls += 'bg-green-100 border-green-300 text-green-700 dark:bg-green-900/30 dark:border-green-700 dark:text-green-300';
                        } else {
                            cls += 'bg-sky-50 dark:bg-slate-700 border-sky-200 dark:border-slate-600 text-sky-700 dark:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-900/30 hover:scale-105 cursor-pointer';
                        }
                        return (
                            <button key={n} className={cls} onClick={() => selectGuess(n)}>{n}</button>
                        );
                    })}
                </div>

                <button
                    onClick={() => setShowHint(!showHint)}
                    className="w-full text-xs font-bold text-slate-400 hover:text-sky-500 transition-colors py-2 flex items-center justify-center gap-1.5"
                >
                    <i className={`fas fa-${showHint ? 'eye-slash' : 'lightbulb'}`}></i>
                    {showHint ? 'Hide Hint' : 'Show Hint (costs 5pts)'}
                </button>

                {score > 0 && (
                    <button
                        onClick={retry}
                        className="mt-2 w-full text-xs font-bold text-rose-400 hover:text-rose-600 transition-colors py-1.5 flex items-center justify-center gap-1.5"
                    >
                        <i className="fas fa-undo"></i> Reset Score
                    </button>
                )}
            </div>
        </div>
    );
};

// ─── Game Menu ────────────────────────────────────────────────────────────────

const difficultyColor: Record<string, string> = {
    Easy: 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400',
    Medium: 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400',
    Hard: 'bg-rose-100 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400',
};

const GameMenu: React.FC<{ onSelect: (id: GameId) => void }> = ({ onSelect }) => (
    <div className="max-w-5xl mx-auto">
        {/* Hero */}
        <div className="text-center mb-10">
            <div className="text-6xl mb-3 drop-shadow-lg">🎮</div>
            <h1 className="text-4xl font-black text-slate-800 dark:text-white mb-2 tracking-tight">Games Zone</h1>
            <p className="text-slate-500 dark:text-slate-400 font-semibold max-w-sm mx-auto">
                Learn coding through fun, interactive mini-games! Each game sharpens a real programming skill.
            </p>
        </div>

        {/* Cards grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {GAMES.map(game => (
                <button
                    key={game.id}
                    onClick={() => onSelect(game.id)}
                    aria-label={`Play ${game.title}`}
                    className="group flex h-full flex-col items-start text-left cz-card p-5 hover:border-emerald-400 transition-all duration-300 hover:-translate-y-1 focus:outline-none focus:ring-4 focus:ring-green-300 dark:focus:ring-green-800"
                >
                    <div className={`w-14 h-14 ${game.color} rounded-2xl flex items-center justify-center text-3xl mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                        {game.emoji}
                    </div>
                    <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-black text-slate-800 dark:text-white text-lg leading-tight">{game.title}</h3>
                    </div>
                    <p className="text-xs font-bold text-slate-400 dark:text-slate-500 mb-2 italic">"{game.tagline}"</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400 font-medium leading-relaxed mb-4">{game.description}</p>
                    <div className="mt-auto flex w-full flex-wrap items-center justify-between gap-2">
                        <Badge text={game.skill} color={`${game.textColor} bg-slate-100 dark:bg-slate-700`} />
                        <Badge text={game.difficulty} color={difficultyColor[game.difficulty]} />
                    </div>
                    <div className={`mt-4 w-full ${game.color} text-white text-xs font-extrabold uppercase tracking-widest py-2 rounded-xl text-center bg-emerald-700`}>
                        Play Now →
                    </div>
                </button>
            ))}
        </div>

        {/* Footer tip */}
        <div className="mt-10 text-center bg-slate-50 dark:bg-slate-800 rounded-2xl p-5 border border-slate-200 dark:border-slate-700">
            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                💡 <strong>Pro tip:</strong> High scores are saved to your browser. Try to beat your personal best on each game!
            </p>
        </div>
    </div>
);

// ─── Main GamesView ───────────────────────────────────────────────────────────

const GamesView: React.FC = () => {
    const [activeGame, setActiveGame] = useState<GameId>('menu');

    const goMenu = () => setActiveGame('menu');

    const renderGame = () => {
        switch (activeGame) {
            case 'sequence': return <CodeSequenceGame onBack={goMenu} />;
            case 'bughunt': return <BugHuntGame onBack={goMenu} />;
            case 'binary': return <BinaryBlasterGame onBack={goMenu} />;
            case 'vault': return <VariableVaultGame onBack={goMenu} />;
            case 'loophero': return <LoopHeroGame onBack={goMenu} />;
            default: return <GameMenu onSelect={setActiveGame} />;
        }
    };

    return (
        <div className="min-h-screen px-4 py-6 cz-main-space">
            <style>{`
                @keyframes wiggle {
                    0%, 100% { transform: translateX(0); }
                    20% { transform: translateX(-6px); }
                    40% { transform: translateX(6px); }
                    60% { transform: translateX(-4px); }
                    80% { transform: translateX(4px); }
                }
                .animate-wiggle { animation: wiggle 0.5s ease-in-out; }
                @keyframes bounce-once {
                    0%, 100% { transform: translateY(0) scale(1); }
                    30% { transform: translateY(-12px) scale(1.04); }
                    60% { transform: translateY(-5px) scale(1.01); }
                }
                .animate-bounce-once { animation: bounce-once 0.6s ease-out; }
            `}</style>
            {renderGame()}
        </div>
    );
};

export default GamesView;
