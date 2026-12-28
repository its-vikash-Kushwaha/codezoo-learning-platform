
// Web Audio API Context
let audioCtx: AudioContext | null = null;

const getContext = () => {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    return audioCtx;
};

// Helper to play a single tone
const playTone = (freq: number, type: OscillatorType, duration: number, startTime: number, vol: number = 0.1) => {
    const ctx = getContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(vol, startTime);
    gain.gain.exponentialRampToValueAtTime(0.01, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration);
};

export const SoundManager = {
    playCorrect: () => {
        const ctx = getContext();
        const now = ctx.currentTime;
        // Happy major arpeggio
        playTone(523.25, 'sine', 0.1, now, 0.1);       // C5
        playTone(659.25, 'sine', 0.1, now + 0.1, 0.1); // E5
        playTone(783.99, 'sine', 0.2, now + 0.2, 0.1); // G5
    },

    playIncorrect: () => {
        const ctx = getContext();
        const now = ctx.currentTime;
        // Dissonant/low buzz
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.linearRampToValueAtTime(100, now + 0.3); // Slide down

        gain.gain.setValueAtTime(0.1, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.3);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + 0.3);
    },

    playLessonComplete: () => {
        const ctx = getContext();
        const now = ctx.currentTime;
        // Victory Jingle
        playTone(523.25, 'square', 0.1, now, 0.05);       // C5
        playTone(523.25, 'square', 0.1, now + 0.1, 0.05); // C5
        playTone(523.25, 'square', 0.1, now + 0.2, 0.05); // C5
        playTone(659.25, 'square', 0.4, now + 0.3, 0.05); // E5
    },

    playCourseComplete: () => {
        const ctx = getContext();
        const now = ctx.currentTime;
        // Fanfare
        playTone(392.00, 'triangle', 0.2, now, 0.1);       // G4
        playTone(523.25, 'triangle', 0.2, now + 0.2, 0.1); // C5
        playTone(659.25, 'triangle', 0.2, now + 0.4, 0.1); // E5
        playTone(783.99, 'triangle', 0.6, now + 0.6, 0.1); // G5
        playTone(1046.50, 'triangle', 0.8, now + 0.8, 0.1); // C6
    }
};
