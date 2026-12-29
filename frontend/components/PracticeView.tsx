
import React, { useState, useRef, useCallback, useEffect } from 'react';

// ─── Constants & Types ────────────────────────────────────────────────────────

// OneCompiler API — proxied via Vite to avoid CORS (/onecompiler/* → https://api.onecompiler.com/*)
const OC_API = '/onecompiler';
const RUN_TIMEOUT_MS = 25_000;
const OC_API_KEY = 'oc_44encxprt_44encxpsf_ca2d0699d7906a3fbff4bffd8f1896dfe099cbd58ca5d0a6';
const LS_KEY = 'codezoo_ide_fs';

interface LangConfig {
    name: string;
    compiler: string;
    entryFile?: string;
    icon: string;
    color: string;
    defaultCode: string;
    monoColor: string;
}

// OneCompiler language IDs: https://onecompiler.com/api-docs
const LANG_MAP: Record<string, LangConfig> = {
    py: {
        name: 'Python', compiler: 'python', icon: 'fab fa-python',
        color: 'text-yellow-400', monoColor: '#facc15',
        defaultCode: '# Python program\nprint("Hello, World!")\n',
    },
    js: {
        name: 'JavaScript', compiler: 'javascript', icon: 'fab fa-js-square',
        color: 'text-yellow-300', monoColor: '#fde047',
        defaultCode: '// JavaScript program\nconsole.log("Hello, World!");\n',
    },
    java: {
        name: 'Java', compiler: 'java', icon: 'fab fa-java',
        color: 'text-orange-400', monoColor: '#fb923c',
        defaultCode: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, World!");\n    }\n}\n',
    },
    c: {
        name: 'C', compiler: 'c', icon: 'fas fa-copyright',
        color: 'text-blue-400', monoColor: '#60a5fa',
        defaultCode: '#include <stdio.h>\n\nint main() {\n    printf("Hello, World!\\n");\n    return 0;\n}\n',
    },
    cpp: {
        name: 'C++', compiler: 'cpp', icon: 'fas fa-code',
        color: 'text-purple-400', monoColor: '#c084fc',
        defaultCode: '#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Hello, World!" << endl;\n    return 0;\n}\n',
    },
    ts: {
        name: 'TypeScript', compiler: 'typescript', icon: 'fas fa-t',
        color: 'text-sky-400', monoColor: '#38bdf8',
        defaultCode: 'const greeting: string = "Hello, World!";\nconsole.log(greeting);\n',
    },
    cs: {
        name: 'C#', compiler: 'csharp', icon: 'fas fa-hashtag',
        color: 'text-violet-400', monoColor: '#a78bfa',
        defaultCode: 'using System;\n\nclass Program {\n    static void Main() {\n        Console.WriteLine("Hello, World!");\n    }\n}\n',
    },
    go: {
        name: 'Go', compiler: 'go', entryFile: 'main.go', icon: 'fas fa-g',
        color: 'text-cyan-400', monoColor: '#22d3ee',
        defaultCode: 'package main\n\nimport "fmt"\n\nfunc main() {\n    fmt.Println("Hello, World!")\n}\n',
    },
    rs: {
        name: 'Rust', compiler: 'rust', icon: 'fas fa-gear',
        color: 'text-orange-300', monoColor: '#fdba74',
        defaultCode: 'fn main() {\n    println!("Hello, World!");\n}\n',
    },
    txt: {
        name: 'Text', compiler: '', icon: 'fas fa-file-alt',
        color: 'text-slate-400', monoColor: '#94a3b8',
        defaultCode: '',
    },
};

const getExt = (name: string) => name.split('.').pop()?.toLowerCase() || 'txt';
const getLang = (name: string): LangConfig => LANG_MAP[getExt(name)] || LANG_MAP['txt'];

// ─── File System Types ────────────────────────────────────────────────────────

type FileId = string;
interface FSFile { kind: 'file'; id: FileId; name: string; content: string; parentId: FileId | null; }
interface FSFolder { kind: 'folder'; id: FileId; name: string; parentId: FileId | null; isOpen: boolean; }
type FSNode = FSFile | FSFolder;

interface IDEState {
    nodes: FSNode[];
    openTabIds: FileId[];
    activeTabId: FileId | null;
}

// ─── Default file system ──────────────────────────────────────────────────────


const defaultNodes: FSNode[] = [
    { kind: 'folder', id: 'folder-1', name: 'My Programs', parentId: null, isOpen: true },
    { kind: 'file', id: 'file-1', name: 'hello.py', content: '# My first Python program\nprint("Hello, CodeZoo!")\n', parentId: 'folder-1' },
    { kind: 'file', id: 'file-2', name: 'hello.js', content: '// My first JS program\nconsole.log("Hello, CodeZoo!");\n', parentId: 'folder-1' },
    { kind: 'folder', id: 'folder-2', name: 'Scratch', parentId: null, isOpen: false },
    { kind: 'file', id: 'file-3', name: 'notes.txt', content: 'Write your notes here!\n', parentId: 'folder-2' },
];

const defaultState: IDEState = {
    nodes: defaultNodes,
    openTabIds: ['file-1'],
    activeTabId: 'file-1',
};

function loadState(): IDEState {
    try {
        const saved = localStorage.getItem(LS_KEY);
        if (saved) return JSON.parse(saved) as IDEState;
    } catch { /* ignore */ }
    return defaultState;
}

function saveState(state: IDEState) {
    localStorage.setItem(LS_KEY, JSON.stringify(state));
}

function uid() { return Math.random().toString(36).slice(2, 10); }

// ─── Tiny keyword highlighter (paints over textarea with a div) ───────────────

function highlight(code: string, ext: string): string {
    const esc = (s: string) =>
        s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    // We will process line by line to handle comments properly
    const lines = code.split('\n');
    const processed = lines.map(raw => {
        let line = esc(raw);

        if (ext === 'py') {
            // Comment takes the rest of the line
            const commentIdx = raw.indexOf('#');
            if (commentIdx >= 0) {
                const before = esc(raw.slice(0, commentIdx));
                const comment = esc(raw.slice(commentIdx));
                line = colorize(before, ext) + `<span style="color:#6b7280">${comment}</span>`;
                return line;
            }
        } else if (['js', 'ts', 'java', 'c', 'cpp'].includes(ext)) {
            const commentIdx = raw.indexOf('//');
            if (commentIdx >= 0) {
                const before = esc(raw.slice(0, commentIdx));
                const comment = esc(raw.slice(commentIdx));
                line = colorize(before, ext) + `<span style="color:#6b7280">${comment}</span>`;
                return line;
            }
        }

        return colorize(line, ext);
    });

    return processed.join('\n');
}

function colorize(html: string, ext: string): string {
    // Strings (single and double quoted) — simplified, no multiline
    html = html.replace(/(&quot;|&#x27;)(.*?)\1/g,
        `<span style="color:#34d399">$1$2$1</span>`);

    // Numbers
    html = html.replace(/\b(\d+\.?\d*)\b/g,
        `<span style="color:#fb923c">$1</span>`);

    // Keywords per language
    const kwMap: Record<string, string[]> = {
        py: ['def', 'class', 'if', 'elif', 'else', 'for', 'while', 'return', 'import', 'from', 'as', 'in', 'not', 'and', 'or', 'is', 'None', 'True', 'False', 'pass', 'break', 'continue', 'lambda', 'try', 'except', 'finally', 'with', 'yield', 'global', 'nonlocal', 'del', 'assert', 'raise', 'print', 'len', 'range', 'input', 'int', 'str', 'float', 'list', 'dict', 'set', 'tuple', 'type', 'self'],
        js: ['const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'class', 'import', 'export', 'from', 'default', 'new', 'this', 'typeof', 'instanceof', 'true', 'false', 'null', 'undefined', 'async', 'await', 'try', 'catch', 'finally', 'throw', 'break', 'continue', 'switch', 'case', 'of', 'in', 'console', 'log'],
        ts: ['const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'class', 'import', 'export', 'from', 'default', 'new', 'this', 'typeof', 'instanceof', 'true', 'false', 'null', 'undefined', 'async', 'await', 'try', 'catch', 'finally', 'throw', 'break', 'continue', 'switch', 'case', 'of', 'in', 'type', 'interface', 'enum', 'string', 'number', 'boolean', 'any', 'void', 'console', 'log'],
        java: ['int', 'char', 'float', 'double', 'void', 'boolean', 'String', 'public', 'private', 'protected', 'static', 'class', 'interface', 'return', 'if', 'else', 'for', 'while', 'new', 'this', 'super', 'import', 'package', 'true', 'false', 'null', 'System', 'out', 'println'],
        c: ['int', 'char', 'float', 'double', 'void', 'return', 'if', 'else', 'for', 'while', 'include', 'printf', 'scanf', 'main', 'struct', 'typedef', 'const', 'unsigned', 'long', 'short', 'NULL'],
        cpp: ['int', 'char', 'float', 'double', 'void', 'bool', 'string', 'return', 'if', 'else', 'for', 'while', 'class', 'new', 'this', 'include', 'cout', 'cin', 'endl', 'namespace', 'std', 'using', 'template', 'public', 'private', 'protected', 'main', 'true', 'false', 'nullptr'],
    };
    const kws = kwMap[ext] || [];
    if (kws.length > 0) {
        const pattern = new RegExp(`\\b(${kws.join('|')})\\b`, 'g');
        html = html.replace(pattern, `<span style="color:#818cf8">$1</span>`);
    }

    return html;
}


// ─── Sub-components ───────────────────────────────────────────────────────────

// Context menu
interface CtxMenu { x: number; y: number; nodeId: FileId | null; parentId: FileId | null; }

interface TreeNodeProps {
    node: FSNode;
    nodes: FSNode[];
    depth: number;
    activeTabId: FileId | null;
    onOpenFile: (id: FileId) => void;
    onToggleFolder: (id: FileId) => void;
    onCtxMenu: (e: React.MouseEvent, nodeId: FileId, parentId: FileId | null) => void;
}

const TreeNode: React.FC<TreeNodeProps> = ({ node, nodes, depth, activeTabId, onOpenFile, onToggleFolder, onCtxMenu }) => {
    const children = nodes.filter(n => n.parentId === node.id);
    const isActive = node.kind === 'file' && node.id === activeTabId;

    return (
        <div>
            <div
                className={`flex items-center gap-1.5 py-0.5 px-2 cursor-pointer rounded text-sm select-none group transition-colors
                    ${isActive ? 'bg-slate-700 text-white' : 'text-slate-300 hover:bg-slate-700/60 hover:text-white'}`}
                style={{ paddingLeft: `${8 + depth * 14}px` }}
                onClick={() => node.kind === 'file' ? onOpenFile(node.id) : onToggleFolder(node.id)}
                onContextMenu={e => onCtxMenu(e, node.id, node.parentId)}
            >
                {node.kind === 'folder' ? (
                    <>
                        <i className={`fas fa-chevron-${node.isOpen ? 'down' : 'right'} text-[9px] text-slate-500 w-2.5`}></i>
                        <i className={`fas fa-folder${node.isOpen ? '-open' : ''} text-amber-400 text-xs w-3.5`}></i>
                    </>
                ) : (
                    <>
                        <span className="w-2.5 inline-block"></span>
                        <i className={`${getLang(node.name).icon} text-[11px] w-3.5`} style={{ color: getLang(node.name).monoColor }}></i>
                    </>
                )}
                <span className="truncate text-xs font-medium leading-5">{node.name}</span>
            </div>
            {node.kind === 'folder' && node.isOpen && children.map(child => (
                <TreeNode
                    key={child.id}
                    node={child}
                    nodes={nodes}
                    depth={depth + 1}
                    activeTabId={activeTabId}
                    onOpenFile={onOpenFile}
                    onToggleFolder={onToggleFolder}
                    onCtxMenu={onCtxMenu}
                />
            ))}
        </div>
    );
};

// ─── Main PracticeView ────────────────────────────────────────────────────────

const PracticeView: React.FC<{ onOpenVisualCoding: () => void }> = ({ onOpenVisualCoding }) => {
    const [state, setState] = useState<IDEState>(loadState);
    const [output, setOutput] = useState('');
    const [isRunning, setIsRunning] = useState(false);
    const runInProgress = useRef(false);
    const [hasError, setHasError] = useState(false);
    const [input, setInput] = useState('');
    const [ctxMenu, setCtxMenu] = useState<CtxMenu | null>(null);
    const [renaming, setRenaming] = useState<FileId | null>(null);
    const [renameVal, setRenameVal] = useState('');
    const [sidebarOpen, setSidebarOpen] = useState(() => window.matchMedia('(min-width: 768px)').matches);
    const [terminalOpen, setTerminalOpen] = useState(true);
    const [newItemMode, setNewItemMode] = useState<{ kind: 'file' | 'folder'; parentId: FileId | null } | null>(null);
    const [newItemName, setNewItemName] = useState('');
    const [runTimes, setRunTimes] = useState<string[]>([]);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const highlightRef = useRef<HTMLDivElement>(null);
    const newItemRef = useRef<HTMLInputElement>(null);
    const renameRef = useRef<HTMLInputElement>(null);

    const { nodes, openTabIds, activeTabId } = state;

    // Persist state
    useEffect(() => { saveState(state); }, [state]);

    // Focus new item input
    useEffect(() => { if (newItemMode) setTimeout(() => newItemRef.current?.focus(), 50); }, [newItemMode]);
    useEffect(() => { if (renaming) setTimeout(() => renameRef.current?.select(), 50); }, [renaming]);

    // Close context menu on click
    useEffect(() => {
        const h = () => setCtxMenu(null);
        document.addEventListener('click', h);
        return () => document.removeEventListener('click', h);
    }, []);

    // Sync scroll between textarea and highlight layer
    const syncScroll = () => {
        if (textareaRef.current && highlightRef.current) {
            highlightRef.current.scrollTop = textareaRef.current.scrollTop;
            highlightRef.current.scrollLeft = textareaRef.current.scrollLeft;
        }
    };

    // ── State helpers ──────────────────────────────────────────────────────────

    const update = (patch: Partial<IDEState>) => setState(prev => ({ ...prev, ...patch }));

    const getFile = (id: FileId | null): FSFile | null => {
        if (!id) return null;
        const n = nodes.find(n => n.id === id);
        return n?.kind === 'file' ? n : null;
    };

    const activeFile = getFile(activeTabId);
    const ext = activeFile ? getExt(activeFile.name) : 'txt';
    const lang = activeFile ? getLang(activeFile.name) : LANG_MAP['txt'];

    // ── File operations ────────────────────────────────────────────────────────

    const openFile = (id: FileId) => {
        update({
            activeTabId: id,
            openTabIds: openTabIds.includes(id) ? openTabIds : [...openTabIds, id],
        });
        if (window.matchMedia('(max-width: 767px)').matches) setSidebarOpen(false);
    };

    const closeTab = (id: FileId, e: React.MouseEvent) => {
        e.stopPropagation();
        const newTabs = openTabIds.filter(t => t !== id);
        const newActive = id === activeTabId
            ? (newTabs[newTabs.indexOf(id) - 1] || newTabs[0] || null)
            : activeTabId;
        update({ openTabIds: newTabs, activeTabId: newActive });
    };

    const updateCode = (code: string) => {
        if (!activeTabId) return;
        update({ nodes: nodes.map(n => n.id === activeTabId && n.kind === 'file' ? { ...n, content: code } : n) });
    };

    const toggleFolder = (id: FileId) => {
        update({ nodes: nodes.map(n => n.id === id && n.kind === 'folder' ? { ...n, isOpen: !n.isOpen } : n) });
    };

    const createItem = () => {
        if (!newItemName.trim() || !newItemMode) return;
        const name = newItemName.trim();
        const newNode: FSNode = newItemMode.kind === 'file'
            ? { kind: 'file', id: uid(), name, content: getLang(name).defaultCode, parentId: newItemMode.parentId }
            : { kind: 'folder', id: uid(), name, parentId: newItemMode.parentId, isOpen: true };

        const newNodes = [...nodes, newNode];
        // Open the folder if it was collapsed
        const patchedNodes = newNodes.map(n =>
            n.id === newItemMode.parentId && n.kind === 'folder' ? { ...n, isOpen: true } : n
        );
        const patch: Partial<IDEState> = { nodes: patchedNodes };
        if (newItemMode.kind === 'file') {
            patch.openTabIds = [...openTabIds, newNode.id];
            patch.activeTabId = newNode.id;
            if (window.matchMedia('(max-width: 767px)').matches) setSidebarOpen(false);
        }
        update(patch);
        setNewItemMode(null);
        setNewItemName('');
    };

    const deleteNode = (id: FileId) => {
        // Collect all descendant ids
        const collect = (pid: FileId): FileId[] => {
            const children = nodes.filter(n => n.parentId === pid);
            return [pid, ...children.flatMap(c => collect(c.id))];
        };
        const toDelete = new Set(collect(id));
        const newNodes = nodes.filter(n => !toDelete.has(n.id));
        const newTabs = openTabIds.filter(t => !toDelete.has(t));
        const newActive = toDelete.has(activeTabId || '') ? (newTabs[0] || null) : activeTabId;
        update({ nodes: newNodes, openTabIds: newTabs, activeTabId: newActive });
    };

    const startRename = (id: FileId) => {
        const n = nodes.find(n => n.id === id);
        if (!n) return;
        setRenaming(id);
        setRenameVal(n.name);
    };

    const commitRename = () => {
        if (!renaming || !renameVal.trim()) { setRenaming(null); return; }
        update({ nodes: nodes.map(n => n.id === renaming ? { ...n, name: renameVal.trim() } : n) });
        setRenaming(null);
    };

    // ── Context menu actions ───────────────────────────────────────────────────

    const handleCtxMenu = (e: React.MouseEvent, nodeId: FileId, parentId: FileId | null) => {
        e.preventDefault();
        e.stopPropagation();
        setCtxMenu({ x: e.clientX, y: e.clientY, nodeId, parentId });
    };

    // ── Tab key in editor ──────────────────────────────────────────────────────

    const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        const ta = e.currentTarget;
        if (e.key === 'Tab') {
            e.preventDefault();
            const s = ta.selectionStart;
            const end = ta.selectionEnd;
            const code = ta.value;
            const newCode = code.substring(0, s) + '    ' + code.substring(end);
            updateCode(newCode);
            requestAnimationFrame(() => {
                if (textareaRef.current) {
                    textareaRef.current.selectionStart = s + 4;
                    textareaRef.current.selectionEnd = s + 4;
                }
            });
        }
        if ((e.ctrlKey || e.metaKey) && e.key === 's') {
            e.preventDefault();
            // Already saved reactively — just flash a "saved" indicator
            setRunTimes(r => [...r.slice(-4), `💾 Saved at ${new Date().toLocaleTimeString()}`]);
        }
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            handleRunCode();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeFile, nodes]);

    // ── Run code via OneCompiler API ───────────────────────────────────────────

    const handleRunCode = async () => {
        if (!activeFile || runInProgress.current) return;
        const langCfg = getLang(activeFile.name);
        if (!langCfg.compiler) {
            setOutput('This file type cannot be compiled. Supported: .py .js .ts .java .c .cpp .cs .go .rs');
            setHasError(true);
            return;
        }
        runInProgress.current = true;
        setOutput('');
        setIsRunning(true);
        setHasError(false);
        setTerminalOpen(true);
        const start = Date.now();

        try {
            // OneCompiler API — single POST, instant response (no polling needed)
            const res = await fetch(`${OC_API}/v1/run`, {
                method: 'POST',
                signal: AbortSignal.timeout(RUN_TIMEOUT_MS),
                headers: {
                    'Content-Type': 'application/json',
                    'X-API-Key': OC_API_KEY,
                },
                body: JSON.stringify({
                    language: langCfg.compiler,
                    stdin: input || '',
                    files: [
                        { name: langCfg.entryFile ?? activeFile.name, content: activeFile.content },
                    ],
                }),
            });

            if (!res.ok) {
                const errText = await res.text();
                throw new Error(`OneCompiler error (${res.status}): ${errText}`);
            }

            const data = await res.json();
            const elapsed = ((Date.now() - start) / 1000).toFixed(2);

            const stdout: string = data.stdout || data.output || '';
            const stderr: string = data.stderr || '';
            const diagnostic: string = data.exception || data.error || '';
            const failed = data.status === 'failed' || data.status === 'error' || Boolean(diagnostic || stderr.trim());
            const details = [stderr, diagnostic].filter((message, index, messages) => message && messages.indexOf(message) === index);
            const result = [stdout, ...details].filter(Boolean).join('\n');

            setOutput(result || (failed ? 'The compiler could not run this program.' : '(No output)'));
            setHasError(failed);
            setRunTimes(r => [...r.slice(-4), failed ? `❌ Error (${elapsed}s)` : `✅ Ran in ${elapsed}s`]);
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Unknown compiler error';
            const timedOut = error instanceof Error && error.name === 'TimeoutError';
            setOutput(timedOut ? 'The compiler did not respond within 25 seconds. Try running the program again.' : `Error: ${message}`);
            setHasError(true);
        } finally {
            runInProgress.current = false;
            setIsRunning(false);
        }
    };

    // ── Render root-level nodes (sorted: folders first) ───────────────────────

    const rootNodes = nodes
        .filter(n => n.parentId === null)
        .sort((a, b) => (a.kind === b.kind ? a.name.localeCompare(b.name) : a.kind === 'folder' ? -1 : 1));

    const lineCount = (activeFile?.content || '').split('\n').length;

    // ─────────────────────────────────────────────────────────────────────────
    return (
        <div className="cz-workspace relative flex bg-[#1e1e2e] text-slate-200 overflow-hidden select-none font-sans">

            {/* ── Activity Bar (far left) ────────────────────────────────── */}
            <div className="w-10 bg-[#181825] flex flex-col items-center py-2 gap-1 border-r border-[#2d2d42] shrink-0">
                <button
                    title="Explorer"
                    onClick={() => setSidebarOpen(o => !o)}
                    className={`w-8 h-8 flex items-center justify-center rounded text-sm transition-colors ${sidebarOpen ? 'text-white bg-slate-700' : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800'}`}
                >
                    <i className="fas fa-folder-tree"></i>
                </button>
                <button
                    title="New File"
                    onClick={() => { setSidebarOpen(true); setNewItemMode({ kind: 'file', parentId: null }); setNewItemName(''); }}
                    className="w-8 h-8 flex items-center justify-center rounded text-slate-500 hover:text-slate-300 hover:bg-slate-800 transition-colors text-sm"
                >
                    <i className="fas fa-file-circle-plus"></i>
                </button>
                <button
                    title="New Folder"
                    onClick={() => { setSidebarOpen(true); setNewItemMode({ kind: 'folder', parentId: null }); setNewItemName(''); }}
                    className="w-8 h-8 flex items-center justify-center rounded text-slate-500 hover:text-slate-300 hover:bg-slate-800 transition-colors text-sm"
                >
                    <i className="fas fa-folder-plus"></i>
                </button>
            </div>

            {/* ── Sidebar (File Explorer) ────────────────────────────────── */}
            {sidebarOpen && (
                <div className="absolute inset-y-0 left-12 z-20 w-52 md:static md:w-56 bg-[#1a1a2e] border-r border-[#2d2d42] flex flex-col shrink-0 overflow-hidden">
                    {/* Sidebar header */}
                    <div className="flex items-center justify-between px-3 py-2 border-b border-[#2d2d42]">
                        <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Explorer</span>
                        <div className="flex gap-1">
                            <button title="New File" onClick={() => { setNewItemMode({ kind: 'file', parentId: null }); setNewItemName(''); }}
                                className="w-5 h-5 flex items-center justify-center text-slate-500 hover:text-slate-200 rounded transition-colors text-[10px]">
                                <i className="fas fa-file-plus"></i>
                            </button>
                            <button title="New Folder" onClick={() => { setNewItemMode({ kind: 'folder', parentId: null }); setNewItemName(''); }}
                                className="w-5 h-5 flex items-center justify-center text-slate-500 hover:text-slate-200 rounded transition-colors text-[10px]">
                                <i className="fas fa-folder-plus"></i>
                            </button>
                        </div>
                    </div>

                    {/* Tree */}
                    <div className="flex-1 overflow-y-auto py-1 text-xs" onContextMenu={e => { e.preventDefault(); setCtxMenu({ x: e.clientX, y: e.clientY, nodeId: null, parentId: null }); }}>
                        {rootNodes.map(node => {
                            if (renaming === node.id) {
                                return (
                                    <div key={node.id} className="px-2 py-0.5">
                                        <input
                                            ref={renameRef}
                                            value={renameVal}
                                            onChange={e => setRenameVal(e.target.value)}
                                            onBlur={commitRename}
                                            onKeyDown={e => { if (e.key === 'Enter') commitRename(); if (e.key === 'Escape') setRenaming(null); }}
                                            className="w-full bg-slate-700 text-white text-xs px-2 py-1 rounded border border-blue-500 outline-none"
                                        />
                                    </div>
                                );
                            }
                            return (
                                <TreeNode
                                    key={node.id}
                                    node={node}
                                    nodes={nodes}
                                    depth={0}
                                    activeTabId={activeTabId}
                                    onOpenFile={openFile}
                                    onToggleFolder={toggleFolder}
                                    onCtxMenu={handleCtxMenu}
                                />
                            );
                        })}

                        {/* New item input row */}
                        {newItemMode && (
                            <div className="px-2 py-1 flex items-center gap-1.5" style={{ paddingLeft: `${8 + (newItemMode.parentId ? 14 : 0)}px` }}>
                                <i className={`${newItemMode.kind === 'folder' ? 'fas fa-folder text-amber-400' : 'fas fa-file text-slate-400'} text-[11px] w-3.5`}></i>
                                <input
                                    ref={newItemRef}
                                    value={newItemName}
                                    onChange={e => setNewItemName(e.target.value)}
                                    onBlur={() => { if (newItemName.trim()) createItem(); else { setNewItemMode(null); setNewItemName(''); } }}
                                    onKeyDown={e => { if (e.key === 'Enter') createItem(); if (e.key === 'Escape') { setNewItemMode(null); setNewItemName(''); } }}
                                    placeholder={newItemMode.kind === 'file' ? 'filename.py' : 'folder-name'}
                                    className="flex-1 bg-slate-700 text-white text-xs px-2 py-0.5 rounded border border-blue-500 outline-none min-w-0"
                                />
                            </div>
                        )}
                    </div>

                    {/* Sidebar footer: run times */}
                    {runTimes.length > 0 && (
                        <div className="border-t border-[#2d2d42] p-2 text-[10px] text-slate-500 space-y-0.5">
                            {runTimes.slice(-2).map((t, i) => <div key={i}>{t}</div>)}
                        </div>
                    )}
                </div>
            )}

            {/* ── Main editor area ───────────────────────────────────────── */}
            <div className="flex-1 flex flex-col min-w-0 min-h-0 pb-5">

                {/* ── Tab bar ───────────────────────────────────────────── */}
                <div className="flex flex-wrap items-end bg-[#181825] border-b border-[#2d2d42] overflow-x-auto shrink-0" style={{ minHeight: '36px' }}>
                    {openTabIds.map(id => {
                        const f = getFile(id);
                        if (!f) return null;
                        const isActive = id === activeTabId;
                        const l = getLang(f.name);
                        return (
                            <div
                                key={id}
                                onClick={() => openFile(id)}
                                className={`flex items-center gap-1.5 px-3 py-2 text-xs cursor-pointer border-r border-[#2d2d42] shrink-0 transition-colors group
                                    ${isActive ? 'bg-[#1e1e2e] text-white border-t-2 border-t-blue-500' : 'text-slate-400 hover:bg-[#1e1e2e]/60 hover:text-slate-200'}`}
                                style={{ maxWidth: '160px' }}
                            >
                                <i className={`${l.icon} text-[10px] shrink-0`} style={{ color: l.monoColor }}></i>
                                <span className="truncate font-medium">{f.name}</span>
                                <button
                                    onClick={e => closeTab(id, e)}
                                    className={`ml-0.5 w-4 h-4 flex items-center justify-center rounded-sm text-[9px] shrink-0 transition-all
                                        ${isActive ? 'opacity-60 hover:opacity-100 hover:bg-slate-600' : 'opacity-0 group-hover:opacity-60 hover:opacity-100 hover:bg-slate-600'}`}
                                >
                                    <i className="fas fa-times"></i>
                                </button>
                            </div>
                        );
                    })}

                </div>

                <div className="flex flex-wrap items-center justify-between gap-1 border-b border-slate-700 bg-slate-900 px-3 py-1">
                    <button onClick={onOpenVisualCoding} className="min-h-9 rounded px-2 text-xs font-bold text-emerald-300 hover:bg-slate-800">
                        <i className="fas fa-puzzle-piece mr-1" aria-hidden="true" /> Visual coding
                    </button>
                    <div className="flex items-center gap-2 shrink-0">
                        {activeFile && lang.compiler && (
                            <button
                                onClick={handleRunCode}
                                aria-label={isRunning ? "Running code" : "Run"}
                                disabled={isRunning}
                                className="flex items-center gap-1.5 bg-green-600 hover:bg-green-500 disabled:bg-slate-600 text-white text-xs font-bold px-3 py-2 rounded transition-colors"
                            >
                                {isRunning
                                    ? <><i className="fas fa-circle-notch fa-spin"></i> Running…</>
                                    : <><i className="fas fa-play" aria-hidden="true"></i> Run</>}
                            </button>
                        )}
                        <button
                            title="Toggle output" aria-label="Toggle output" aria-expanded={terminalOpen}
                            onClick={() => setTerminalOpen(o => !o)}
                            className={`text-[11px] flex items-center gap-1 px-2 py-1.5 rounded font-bold uppercase tracking-wide transition-colors ${terminalOpen ? 'bg-slate-700 text-slate-200' : 'text-slate-500 hover:bg-slate-700 hover:text-slate-200'}`}
                        >
                            <i className="fas fa-terminal"></i>
                        </button>
                    </div>
                </div>

                {/* ── Editor + Terminal ─────────────────────────────────── */}
                <div className="flex-1 flex flex-col min-h-0">

                    {/* Editor pane */}
                    <div className={`flex min-w-0 overflow-hidden ${terminalOpen ? 'flex-[3]' : 'flex-1'} min-h-0`}>

                        {activeFile ? (
                            <>
                                {/* Line numbers */}
                                <div
                                    className="bg-[#1a1a2e] text-slate-600 font-mono text-xs py-3 pr-3 pl-2 text-right select-none border-r border-[#2d2d42] shrink-0 overflow-hidden"
                                    style={{ minWidth: `${String(lineCount).length * 8 + 16}px` }}
                                >
                                    {Array.from({ length: lineCount }, (_, i) => (
                                        <div key={i} className="leading-6 h-6">{i + 1}</div>
                                    ))}
                                </div>

                                {/* Editor with highlight overlay */}
                                <div className="relative flex-1 min-w-0 overflow-hidden">
                                    {/* Syntax highlight layer (behind textarea) */}
                                    <div
                                        ref={highlightRef}
                                        aria-hidden="true"
                                        className="absolute inset-0 font-mono text-xs p-3 leading-6 whitespace-pre overflow-hidden pointer-events-none"
                                        style={{ color: '#94a3b8', letterSpacing: 'normal' }}
                                        dangerouslySetInnerHTML={{ __html: highlight(activeFile.content, ext) + '\n' }}
                                    />
                                    {/* Actual editable textarea (transparent text so highlight shows through) */}
                                    <textarea
                                        ref={textareaRef}
                                        aria-label="Code editor"
                                        value={activeFile.content}
                                        onChange={e => updateCode(e.target.value)}
                                        onKeyDown={handleKeyDown}
                                        onScroll={syncScroll}
                                        spellCheck={false}
                                        className="absolute inset-0 w-full h-full font-mono text-xs p-3 leading-6 resize-none outline-none bg-transparent caret-white"
                                        style={{ color: 'transparent', caretColor: '#fff' }}
                                    />
                                </div>
                            </>
                        ) : (
                            /* Welcome / no file */
                            <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                                <div className="text-6xl mb-4">🦎</div>
                                <h2 className="text-xl font-bold text-slate-400 mb-2">Welcome to CodeZoo IDE</h2>
                                <p className="text-slate-500 text-sm max-w-xs">Open a file from the explorer on the left, or create a new one to start coding!</p>
                                <div className="mt-6 flex gap-3 flex-wrap justify-center">
                                    {['py', 'js', 'java', 'c', 'cpp'].map(e => (
                                        <button
                                            key={e}
                                            onClick={() => { setNewItemMode({ kind: 'file', parentId: null }); setNewItemName(`main.${e}`); setSidebarOpen(true); }}
                                            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-2 rounded-lg text-xs font-bold transition-colors border border-slate-700"
                                        >
                                            <i className={`${LANG_MAP[e].icon} text-xs`} style={{ color: LANG_MAP[e].monoColor }}></i>
                                            New .{e} file
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* ── Terminal ─────────────────────────────────────── */}
                    {terminalOpen && (
                        <div className="flex flex-col border-t border-[#2d2d42] bg-[#0f0f1a] flex-[1.2] min-h-0" style={{ minHeight: '140px', maxHeight: '45%' }}>
                            {/* Terminal title bar */}
                            <div className="flex items-center justify-between px-4 py-1.5 bg-[#181825] border-b border-[#2d2d42] shrink-0">
                                <div className="flex items-center gap-3">
                                    <div className="flex gap-1.5">
                                        <div className="w-2.5 h-2.5 rounded-full bg-red-500"></div>
                                        <div className="w-2.5 h-2.5 rounded-full bg-yellow-500"></div>
                                        <div className="w-2.5 h-2.5 rounded-full bg-green-500"></div>
                                    </div>
                                    <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">Terminal</span>
                                    {activeFile && <span className="text-[10px] text-slate-600">— {activeFile.name}</span>}
                                </div>
                                <div className="flex gap-2">
                                    <button onClick={() => { setOutput(''); setHasError(false); }} className="text-[10px] text-slate-500 hover:text-slate-300 transition-colors font-bold uppercase tracking-wide">
                                        Clear
                                    </button>
                                    <button onClick={() => setTerminalOpen(false)} className="text-[10px] text-slate-500 hover:text-slate-300 transition-colors">
                                        <i className="fas fa-times"></i>
                                    </button>
                                </div>
                            </div>

                            {/* Output */}
                            <div className="flex-1 overflow-y-auto p-3 font-mono text-xs min-h-0">
                                {isRunning ? (
                                    <div className="text-slate-500"><i className="fas fa-circle-notch fa-spin mr-2 text-green-400"></i>Executing…</div>
                                ) : output ? (
                                    <pre className={`whitespace-pre-wrap leading-5 ${hasError ? 'text-red-400' : 'text-green-400'}`}>{output}</pre>
                                ) : (
                                    <span className="text-slate-600">Press <kbd className="bg-slate-800 border border-slate-700 rounded px-1 py-0.5 font-sans text-[9px]">Ctrl+Enter</kbd> or <span className="text-green-500 font-bold">▶ Run</span> to execute your code.</span>
                                )}
                            </div>

                            {/* Stdin input */}
                            <div className="border-t border-[#2d2d42] shrink-0 bg-[#181825]">
                                <div className="flex items-start">
                                    <span className="text-green-500 font-mono text-xs px-3 py-2 select-none shrink-0">{'>'}</span>
                                    <textarea
                                        value={input}
                                        onChange={e => setInput(e.target.value)}
                                        className="flex-1 bg-transparent text-slate-300 font-mono text-xs py-2 pr-3 resize-none focus:outline-none placeholder-slate-700"
                                        placeholder="stdin — type program input here if needed…"
                                        rows={2}
                                        spellCheck={false}
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* ── Status Bar ────────────────────────────────────────────── */}
            <div className="absolute bottom-0 left-0 right-0 h-5 bg-[#11111d] flex items-center px-3 gap-4 border-t border-[#2d2d42] text-[10px] text-slate-500 font-mono z-10">
                {activeFile && (
                    <>
                        <span className="flex items-center gap-1">
                            <i className={`${lang.icon} text-[9px]`} style={{ color: lang.monoColor }}></i>
                            {lang.name}
                        </span>
                        <span>{lineCount} lines</span>
                        <span>{activeFile.content.length} chars</span>
                        <span className="text-slate-600">·</span>
                        <span>Ctrl+Enter to Run · Ctrl+S to Save</span>
                    </>
                )}
                <div className="flex-1"></div>
                <span className="text-green-500">CodeZoo IDE</span>
            </div>

            {/* ── Context Menu ──────────────────────────────────────────── */}
            {ctxMenu && (
                <div
                    className="fixed z-50 bg-[#252538] border border-[#3d3d5c] rounded-lg shadow-2xl py-1 w-44 text-xs"
                    style={{ left: ctxMenu.x, top: ctxMenu.y }}
                    onClick={e => e.stopPropagation()}
                >
                    {ctxMenu.nodeId && (
                        <>
                            {/* Open (files only) */}
                            {nodes.find(n => n.id === ctxMenu.nodeId)?.kind === 'file' && (
                                <button
                                    onClick={() => { openFile(ctxMenu.nodeId!); setCtxMenu(null); }}
                                    className="w-full text-left px-3 py-1.5 text-slate-300 hover:bg-slate-700 flex items-center gap-2 transition-colors"
                                >
                                    <i className="fas fa-external-link-alt w-3 text-slate-500"></i> Open
                                </button>
                            )}
                            {/* New File inside folder */}
                            {nodes.find(n => n.id === ctxMenu.nodeId)?.kind === 'folder' && (
                                <>
                                    <button
                                        onClick={() => { setNewItemMode({ kind: 'file', parentId: ctxMenu.nodeId }); setNewItemName(''); setCtxMenu(null); setSidebarOpen(true); }}
                                        className="w-full text-left px-3 py-1.5 text-slate-300 hover:bg-slate-700 flex items-center gap-2 transition-colors"
                                    >
                                        <i className="fas fa-file-plus w-3 text-slate-500"></i> New File
                                    </button>
                                    <button
                                        onClick={() => { setNewItemMode({ kind: 'folder', parentId: ctxMenu.nodeId }); setNewItemName(''); setCtxMenu(null); setSidebarOpen(true); }}
                                        className="w-full text-left px-3 py-1.5 text-slate-300 hover:bg-slate-700 flex items-center gap-2 transition-colors"
                                    >
                                        <i className="fas fa-folder-plus w-3 text-slate-500"></i> New Folder
                                    </button>
                                </>
                            )}
                            <div className="border-t border-[#3d3d5c] my-1"></div>
                            <button
                                onClick={() => { startRename(ctxMenu.nodeId!); setCtxMenu(null); }}
                                className="w-full text-left px-3 py-1.5 text-slate-300 hover:bg-slate-700 flex items-center gap-2 transition-colors"
                            >
                                <i className="fas fa-pencil w-3 text-slate-500"></i> Rename
                            </button>
                            <button
                                onClick={() => { if (confirm('Delete this item and all its contents?')) { deleteNode(ctxMenu.nodeId!); } setCtxMenu(null); }}
                                className="w-full text-left px-3 py-1.5 text-red-400 hover:bg-red-900/30 flex items-center gap-2 transition-colors"
                            >
                                <i className="fas fa-trash w-3 text-red-500"></i> Delete
                            </button>
                        </>
                    )}
                    {/* Background right-click (no node selected) */}
                    {!ctxMenu.nodeId && (
                        <>
                            <button
                                onClick={() => { setNewItemMode({ kind: 'file', parentId: null }); setNewItemName(''); setCtxMenu(null); }}
                                className="w-full text-left px-3 py-1.5 text-slate-300 hover:bg-slate-700 flex items-center gap-2 transition-colors"
                            >
                                <i className="fas fa-file-plus w-3 text-slate-500"></i> New File
                            </button>
                            <button
                                onClick={() => { setNewItemMode({ kind: 'folder', parentId: null }); setNewItemName(''); setCtxMenu(null); }}
                                className="w-full text-left px-3 py-1.5 text-slate-300 hover:bg-slate-700 flex items-center gap-2 transition-colors"
                            >
                                <i className="fas fa-folder-plus w-3 text-slate-500"></i> New Folder
                            </button>
                        </>
                    )}
                </div>
            )}
        </div>
    );
};

export default PracticeView;