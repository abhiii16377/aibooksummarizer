import { useState, useEffect } from 'react';
import './AudioPlayer.css';

/**
 * AudioPlayer Component
 * Text-to-speech player for book summaries
 */
const AudioPlayer = ({ text, language = 'en', label = "Play Audio Summary" }) => {
    const [isPlaying, setIsPlaying] = useState(false);
    const [isPaused, setIsPaused] = useState(false);
    const [voices, setVoices] = useState([]);
    const [selectedVoice, setSelectedVoice] = useState(null);

    // Initialize voices
    useEffect(() => {
        const loadVoices = () => {
            const availableVoices = window.speechSynthesis.getVoices();
            if (availableVoices.length > 0) {
                const langPrefix = language.split('-')[0];
                const filteredVoices = availableVoices.filter(v => v.lang.startsWith(langPrefix));
                setVoices(filteredVoices.length > 0 ? filteredVoices : availableVoices);

                if (!selectedVoice && filteredVoices.length > 0) {
                    const preferred = filteredVoices.find(v => v.name.includes('Google') || v.name.includes('Natural')) || filteredVoices[0];
                    setSelectedVoice(preferred.name);
                }
            }
        };

        loadVoices();
        if (window.speechSynthesis.onvoiceschanged !== undefined) {
            window.speechSynthesis.onvoiceschanged = loadVoices;
        }
    }, [language]);

    // Use Web Speech API for text-to-speech
    const speak = () => {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = language;
            utterance.rate = 1.0;
            utterance.pitch = 1.0;

            if (selectedVoice) {
                const voiceObj = voices.find(v => v.name === selectedVoice);
                if (voiceObj) utterance.voice = voiceObj;
            }

            utterance.onstart = () => {
                setIsPlaying(true);
                setIsPaused(false);
            };

            utterance.onend = () => {
                setIsPlaying(false);
                setIsPaused(false);
            };

            utterance.onerror = (event) => {
                console.error('Speech synthesis error:', event);
                setIsPlaying(false);
                setIsPaused(false);
            };

            window.speechSynthesis.speak(utterance);
        } else {
            alert('Text-to-speech is not supported in your browser');
        }
    };

    const pause = () => {
        if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
            window.speechSynthesis.pause();
            setIsPaused(true);
        }
    };

    const resume = () => {
        if (window.speechSynthesis.paused) {
            window.speechSynthesis.resume();
            setIsPaused(false);
        }
    };

    const stop = () => {
        window.speechSynthesis.cancel();
        setIsPlaying(false);
        setIsPaused(false);
    };

    return (
        <div className={`audio-player ${isPlaying ? 'is-playing' : ''}`}>
            <div className="audio-controls">
                {!isPlaying ? (
                    <button onClick={speak} className="audio-btn play-btn" title="Play">
                        <span className="audio-icon">🔊</span>
                        {label}
                    </button>
                ) : (
                    <div className="playing-controls">
                        {!isPaused ? (
                            <button onClick={pause} className="audio-btn pause-btn" title="Pause">
                                <span className="audio-icon">⏸️</span>
                                Pause
                            </button>
                        ) : (
                            <button onClick={resume} className="audio-btn resume-btn" title="Resume">
                                <span className="audio-icon">▶️</span>
                                Resume
                            </button>
                        )}
                        <button onClick={stop} className="audio-btn stop-btn" title="Stop">
                            <span className="audio-icon">⏹️</span>
                            Stop
                        </button>

                        <div className="voice-mini-selector">
                            <select
                                value={selectedVoice || ''}
                                onChange={(e) => setSelectedVoice(e.target.value)}
                                className="voice-select-mini"
                            >
                                {voices.map(voice => (
                                    <option key={voice.name} value={voice.name}>
                                        {voice.name.split(' ')[0]}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                )}
            </div>

            {isPlaying && (
                <div className="audio-visualizer-mini">
                    <div className="wave-bar"></div>
                    <div className="wave-bar"></div>
                    <div className="wave-bar"></div>
                    <div className="wave-bar"></div>
                </div>
            )}
        </div>
    );
};

export default AudioPlayer;
