import React, { useState, useEffect } from 'react';

// Snap! is a full-featured Scratch-like visual programming environment
// Created by UC Berkeley - open source, free, allows iframe embedding
// Has: sprites, costumes, sounds, blocks, pen, events, custom blocks, etc.
const SNAP_URL = 'https://snap.berkeley.edu/snap/snap.html';

const VisualCodingView: React.FC<{ onBack: () => void }> = ({ onBack }) => {
    const [isLoading, setIsLoading] = useState(true);
    const [showFallback, setShowFallback] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => {
            if (isLoading) setShowFallback(true);
        }, 15000);
        return () => clearTimeout(timer);
    }, [isLoading]);

    const toggleFullscreen = () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
            setIsFullscreen(true);
        } else {
            document.exitFullscreen();
            setIsFullscreen(false);
        }
    };

    return (
        <div className="animate-fade-in flex flex-col cz-workspace">
            {/* Top Bar */}
            <div className="flex items-center justify-between bg-white dark:bg-slate-800 border-b-2 border-slate-200 dark:border-slate-700 px-3 py-1.5 shrink-0">
                <div className="flex items-center gap-3">
                    <button onClick={onBack} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
                        <i className="fas fa-arrow-left"></i>
                    </button>
                    <h1 className="text-base md:text-lg font-black text-slate-800 dark:text-white flex items-center gap-2">
                        <span className="text-xl">🐱</span>
                        <span className="hidden sm:inline">Visual Coding Studio</span>
                        <span className="sm:hidden">Visual</span>
                    </h1>
                    <span className="text-[10px] bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400 px-2 py-0.5 rounded-full font-bold uppercase hidden sm:inline-block">
                        Powered by Snap!
                    </span>
                </div>
                <div className="flex items-center gap-2">
                    <a
                        href="https://snap.berkeley.edu/snap/help/SnapManual.pdf"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-slate-400 hover:text-blue-500 p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors text-sm hidden sm:inline-flex items-center gap-1"
                        title="Snap! Manual"
                    >
                        <i className="fas fa-book"></i>
                    </a>
                    <a
                        href="https://snap.berkeley.edu/explore"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-slate-400 hover:text-purple-500 p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors text-sm hidden sm:inline-flex items-center gap-1"
                        title="Explore Community Projects"
                    >
                        <i className="fas fa-globe"></i>
                    </a>
                    <button
                        onClick={toggleFullscreen}
                        className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                        title="Toggle Fullscreen"
                    >
                        <i className={`fas fa-${isFullscreen ? 'compress' : 'expand'}`}></i>
                    </button>
                </div>
            </div>

            {/* Snap! Editor */}
            <div className="flex-1 relative bg-white min-h-0">
                {/* Loading overlay */}
                {isLoading && (
                    <div className="absolute inset-0 z-10 bg-slate-900 flex flex-col items-center justify-center gap-4">
                        <div className="text-6xl animate-bounce">🐱</div>
                        <div className="text-white text-lg font-bold">Loading Visual Coding Studio...</div>
                        <div className="text-slate-400 text-sm">
                            Preparing sprites, blocks, and sounds
                        </div>
                        <div className="w-48 h-1.5 bg-slate-700 rounded-full overflow-hidden mt-2">
                            <div className="h-full bg-green-500 rounded-full animate-pulse" style={{ width: '70%' }}></div>
                        </div>
                        {showFallback && (
                            <div className="mt-4 text-center space-y-3">
                                <p className="text-yellow-400 text-sm">Taking longer than expected...</p>
                                <button
                                    onClick={() => window.open(SNAP_URL, '_blank')}
                                    className="bg-green-500 hover:bg-green-600 text-white font-bold px-4 py-2 rounded-lg text-sm transition-colors"
                                >
                                    <i className="fas fa-external-link-alt mr-2"></i>Open in New Tab
                                </button>
                            </div>
                        )}
                    </div>
                )}

                <iframe
                    src={SNAP_URL}
                    title="Visual Coding Studio"
                    className="w-full h-full border-0"
                    allow="autoplay; clipboard-write; microphone; camera"
                    onLoad={() => setIsLoading(false)}
                />
            </div>
        </div>
    );
};

export default VisualCodingView;