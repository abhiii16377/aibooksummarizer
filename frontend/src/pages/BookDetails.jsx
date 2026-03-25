import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { booksAPI } from '../services/api';
import AudioPlayer from '../components/AudioPlayer';
import CharacterGraph from '../components/CharacterGraph';
import jsPDF from 'jspdf';
import { saveAs } from 'file-saver';
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from 'docx';
import { downloadAnkiDeck } from '../utils/ankiExport';
import { ArrowLeft, Download, Languages, BookOpen, Users, Activity, GraduationCap, Headphones, FileText, File, Loader2, Trash2, Maximize2, Minimize2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import './BookDetails.css';
import './BookDetails-custom.css';

/**
 * Book Details Page
 * Displays comprehensive book information including summaries, chapters, and graph
 */
const BookDetails = () => {
    const { id } = useParams();
    const [book, setBook] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [activeTab, setActiveTab] = useState('summary');
    const [selectedLanguage, setSelectedLanguage] = useState('en');
    const [translating, setTranslating] = useState(false);
    const [translation, setTranslation] = useState(null);
    const [translationProgress, setTranslationProgress] = useState(0);
    const [zenMode, setZenMode] = useState(false);
    const [generatingAudiobook, setGeneratingAudiobook] = useState(false);

    useEffect(() => {
        fetchBook();
    }, [id]);

    // Auto-refresh while processing
    useEffect(() => {
        if (book && (book.processingStatus === 'processing' || book.processingStatus === 'pending')) {
            const interval = setInterval(() => {
                fetchBook();
            }, 5000); // Poll every 5 seconds
            return () => clearInterval(interval);
        }
    }, [book?.processingStatus]);

    const fetchBook = async () => {
        try {
            setLoading(true);
            const response = await booksAPI.getBook(id);
            // API service returns response.data directly
            // Backend returns: { success: true, data: { book } }
            // So we access response.data.book
            if (response && response.success && response.data && response.data.book) {
                setBook(response.data.book);
                setError('');
            } else {
                setError('Failed to load book details');
            }
        } catch (err) {
            console.error('Error fetching book:', err);
            setError('Failed to load details');
        } finally {
            setLoading(false);
        }
    };

    const handleTranslate = async () => {
        if (selectedLanguage === 'en') {
            setTranslation(null);
            setTranslationProgress(0);
            return;
        }

        setTranslating(true);
        setTranslationProgress(0);

        // Simulate progress
        const progressInterval = setInterval(() => {
            setTranslationProgress(prev => {
                if (prev >= 90) {
                    clearInterval(progressInterval);
                    return 90;
                }
                return prev + 10;
            });
        }, 200);

        try {
            const response = await booksAPI.translateBook(id, selectedLanguage);
            setTranslationProgress(100);
            setTimeout(() => {
                setTranslation(response.data.translation);
                setTranslating(false);
                setTranslationProgress(0);
            }, 500);
        } catch (err) {
            console.error('Translation error:', err);
            alert('Failed to translate summary');
            setTranslating(false);
            setTranslationProgress(0);
        } finally {
            clearInterval(progressInterval);
        }
    };

    const handleDelete = async () => {
        if (!window.confirm('Are you sure you want to delete this book from your library?')) {
            return;
        }

        try {
            await booksAPI.deleteBook(id);
            window.location.href = '/dashboard';
        } catch (err) {
            console.error('Error deleting book:', err);
            alert('Failed to delete book');
        }
    };

    const languages = [
        { code: 'en', name: 'English' },
        { code: 'es', name: 'Spanish' },
        { code: 'fr', name: 'French' },
        { code: 'de', name: 'German' },
        { code: 'it', name: 'Italian' },
        { code: 'pt', name: 'Portuguese' },
        { code: 'ru', name: 'Russian' },
        { code: 'zh', name: 'Chinese' },
        { code: 'ja', name: 'Japanese' },
        { code: 'ko', name: 'Korean' },
        { code: 'hi', name: 'Hindi' },
        { code: 'ta', name: 'Tamil' },
        { code: 'tanglish', name: 'Tanglish' },
    ];

    const generateFullAudiobook = () => {
        setGeneratingAudiobook(true);
        try {
            // Compile all chapter summaries into one text block
            const fullScript = book.chapters.map(ch => `Chapter ${ch.chapterNumber}: ${ch.title}. ${ch.summary}`).join('\\n\\n');
            const blob = new Blob([fullScript], { type: 'text/plain' });
            saveAs(blob, `${book.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_audio_script.txt`);
            alert('Full script downloaded! Send this payload to your TTS engine.');
        } catch (err) {
            console.error('Error generating audio script:', err);
            alert('Failed to generate full audio script.');
        } finally {
            setGeneratingAudiobook(false);
        }
    };

    const downloadPDF = () => {
        const doc = new jsPDF();
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        const margin = 20;
        let y = 30;

        // Header
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(22);
        doc.setTextColor(99, 102, 241); // Primary Indigo
        doc.text(book.title, margin, y);
        y += 10;

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(16);
        doc.setTextColor(100, 100, 100);
        doc.text(`by ${book.author}`, margin, y);
        y += 15;

        // Horizontal Line
        doc.setDrawColor(99, 102, 241);
        doc.setLineWidth(0.5);
        doc.line(margin, y, pageWidth - margin, y);
        y += 15;

        // Summary Content
        doc.setFontSize(14);
        doc.setTextColor(30, 30, 30);
        doc.text('Overall Summary', margin, y);
        y += 10;

        doc.setFontSize(11);
        doc.setTextColor(60, 60, 60);
        const summaryText = translation?.overallSummary || book.overallSummary;
        const splitText = doc.splitTextToSize(summaryText, pageWidth - (margin * 2));

        for (let i = 0; i < splitText.length; i++) {
            if (y > pageHeight - margin) {
                doc.addPage();
                y = 25;
            }
            doc.text(splitText[i], margin, y);
            y += 7;
        }

        doc.save(`${book.title.replace(/\s+/g, '_')}_Summary.pdf`);
    };

    const downloadDOCX = () => {
        const summaryText = translation?.overallSummary || book.overallSummary;
        const doc = new Document({
            sections: [{
                properties: {
                    page: {
                        margin: {
                            top: 720, // 0.5 inch
                            right: 720,
                            bottom: 720,
                            left: 720,
                        },
                    },
                },
                children: [
                    new Paragraph({
                        text: book.title,
                        heading: HeadingLevel.TITLE,
                        spacing: { after: 200 },
                    }),
                    new Paragraph({
                        text: `by ${book.author}`,
                        heading: HeadingLevel.HEADING_2,
                        spacing: { after: 400 },
                    }),
                    new Paragraph({
                        text: "Overall Summary",
                        heading: HeadingLevel.HEADING_1,
                        spacing: { before: 200, after: 200 },
                    }),
                    ...summaryText.split('\n').map(line =>
                        new Paragraph({
                            children: [new TextRun({ text: line.trim(), size: 24 })],
                            spacing: { after: 150 },
                        })
                    ),
                ],
            }],
        });

        Packer.toBlob(doc).then((blob) => {
            saveAs(blob, `${book.title.replace(/\s+/g, '_')}_Summary.docx`);
        });
    };

    if (loading) {
        return (
            <div className="book-details-page cosmic-theme">
                <div className="container">
                    <div className="loading-state">
                        <Loader2 size={48} className="animate-spin text-primary" />
                        <p>Retrieving Neural Data...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (error || !book) {
        return (
            <div className="book-details-page cosmic-theme">
                <div className="container">
                    <div className="alert alert-error">{error || 'Book not found'}</div>
                    <Link to="/dashboard" className="btn btn-secondary">
                        <ArrowLeft size={18} />
                        Back to Dashboard
                    </Link>
                </div>
            </div>
        );
    }

    const isPoem = book.type === 'poem';

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`book-details-page cosmic-theme ${zenMode ? 'zen-mode-active' : ''}`}
        >
            <div className="container">
                {/* Zen Mode Escape Hatch */}
                <AnimatePresence>
                    {zenMode && (
                        <motion.button
                            className="btn-exit-zen"
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            onClick={() => setZenMode(false)}
                        >
                            <Minimize2 size={18} />
                            Exit Zen Mode
                        </motion.button>
                    )}
                </AnimatePresence>

                {/* Book Header */}
                {!zenMode && (
                    <div className="book-header-section glass-panel fade-in">
                        <Link to="/dashboard" className="back-link">
                            <ArrowLeft size={18} />
                            <span>Return to Dashboard</span>
                        </Link>

                        <div className="book-hero-layout">
                            <div className="book-identity">
                                <div className="book-type-tag">{book.type.toUpperCase()} ANALYSIS</div>
                                <div className="title-row">
                                    <h1><span className="text-gradient">{book.title}</span></h1>
                                    <button
                                        onClick={handleDelete}
                                        className="btn-icon-danger"
                                        title="Delete Book"
                                    >
                                        <Trash2 size={28} />
                                    </button>
                                </div>
                                <p className="author-line">Subject: <span className="text-highlight">{book.author}</span></p>
                                <div className="hero-metrics">
                                    <div className="metric">
                                        <span className="metric-val">{book.chapters?.length || 0}</span>
                                        <span className="metric-lbl">SEGMENTS</span>
                                    </div>
                                    <div className="metric">
                                        <span className="metric-val">{book.characters?.length || 0}</span>
                                        <span className="metric-lbl">ENTITIES</span>
                                    </div>
                                    <div className="metric">
                                        <span className="metric-val">{book.wordCount ? (book.wordCount / 1000).toFixed(1) + 'k' : '—'}</span>
                                        <span className="metric-lbl">LEXICAL SIZE</span>
                                    </div>
                                </div>
                            </div>
                            <div className="book-action-dock">
                                <div className="download-group">
                                    <button onClick={() => setZenMode(true)} className="btn btn-outline btn-sm zen-toggle-btn">
                                        <Maximize2 size={16} />
                                        ZEN MODE
                                    </button>
                                    <button onClick={downloadPDF} className="btn btn-outline btn-sm">
                                        <FileText size={16} />
                                        EXPORT PDF
                                    </button>
                                    <button onClick={downloadDOCX} className="btn btn-outline btn-sm">
                                        <File size={16} />
                                        EXPORT DOCX
                                    </button>
                                    <button onClick={() => downloadAnkiDeck(book)} className="btn btn-outline btn-sm">
                                        <GraduationCap size={16} />
                                        ANKI
                                    </button>
                                </div>
                                <div className="translation-dock">
                                    <div className="input-with-icon">
                                        <Languages size={16} className="input-icon" />
                                        <select
                                            value={selectedLanguage}
                                            onChange={(e) => setSelectedLanguage(e.target.value)}
                                            className="language-selector-select"
                                        >
                                            {languages.map(lang => (
                                                <option key={lang.code} value={lang.code}>
                                                    {lang.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    {selectedLanguage !== 'en' && (
                                        <button onClick={handleTranslate} className="btn btn-primary btn-sm" disabled={translating}>
                                            {translating ? (
                                                <>
                                                    <Loader2 size={14} className="animate-spin" />
                                                    SYNCING...
                                                </>
                                            ) : 'SYNC TRANSLATION'}
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Translation Progress Indicator */}
                        {translating && (
                            <div className="translation-progress-container">
                                <div className="progress-header">
                                    <span className="progress-label">NEURAL TRANSLATION SYNC</span>
                                    <span className="progress-percentage">{translationProgress}%</span>
                                </div>
                                <div className="progress-bar-track">
                                    <div
                                        className="progress-bar-fill"
                                        style={{ width: `${translationProgress}%` }}
                                    ></div>
                                </div>
                            </div>
                        )}

                        {/* Book Processing Progress Indicator */}
                        {(book.processingStatus === 'processing' || book.processingStatus === 'pending') && (
                            <div className="processing-progress-container glass-panel-gradient">
                                <div className="processing-header">
                                    <div className="processing-title">
                                        <Loader2 size={24} className="animate-spin text-primary" />
                                        <span>NEURAL ENGINE ACTIVE</span>
                                    </div>
                                    <span className="processing-percentage">{book.progress || 0}%</span>
                                </div>

                                <div className="processing-status-text">
                                    {book.progressText || 'Analyzing literary structure...'}
                                </div>

                                <div className="progress-bar-track">
                                    <div
                                        className="progress-bar-fill processing-fill"
                                        style={{ width: `${book.progress || 0}%` }}
                                    ></div>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Academic Navigation */}
                {!zenMode && (
                    <div className="academic-tabs fade-in">
                        <button className={`atab ${activeTab === 'summary' ? 'active' : ''}`} onClick={() => setActiveTab('summary')}>
                            <FileText size={18} />
                            CORE SYNTHESIS
                        </button>
                        <button className={`atab ${activeTab === 'chapters' ? 'active' : ''}`} onClick={() => setActiveTab('chapters')}>
                            <BookOpen size={18} />
                            SEGMENT ANALYSIS
                        </button>
                        <button className={`atab ${activeTab === 'characters' ? 'active' : ''}`} onClick={() => setActiveTab('characters')}>
                            <Users size={18} />
                            ENTITY MAPPING
                        </button>
                        <button className={`atab ${activeTab === 'graph' ? 'active' : ''}`} onClick={() => setActiveTab('graph')}>
                            <Activity size={18} />
                            3D RELATIONS
                        </button>
                        <button className={`atab ${activeTab === 'quiz' ? 'active' : ''}`} onClick={() => setActiveTab('quiz')}>
                            <GraduationCap size={18} />
                            ASSESSMENT
                        </button>
                        <button className={`atab ${activeTab === 'audio' ? 'active' : ''}`} onClick={() => setActiveTab('audio')}>
                            <Headphones size={18} />
                            AUDIO BRIEF
                        </button>
                    </div>
                )}

                {/* Research Output Content */}
                <div className={`research-output glass-card ${zenMode ? 'zen-mode-content' : ''}`}>
                    <AnimatePresence mode="wait">
                        {activeTab === 'summary' && (
                            <motion.div
                                key="summary"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.2 }}
                            >
                                <h2 className="section-title">Academic Synthesis</h2>
                                <div className="prose-container">
                                    {translation && selectedLanguage !== 'en' ? (
                                        <p className="prose-text">{translation.overallSummary}</p>
                                    ) : (
                                        <p className="prose-text">{book.overallSummary || 'Synthesis pending engine completion.'}</p>
                                    )}
                                </div>
                            </motion.div>
                        )}

                        {activeTab === 'chapters' && (
                            <motion.div
                                key="chapters"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.2 }}
                            >
                                <h2 className="section-title">{isPoem ? 'Segment Dissection' : 'Chapter Analysis'}</h2>
                                {book.chapters && book.chapters.length > 0 ? (
                                    <div className="chapters-grid-vertical">
                                        {book.chapters.map((ch, i) => {
                                            const isQuotaError = ch.summary?.includes('[API quota exceeded');

                                            return (
                                                <div key={i} className="chapter-analysis-card glass-panel-sm">
                                                    <div className="ch-meta">
                                                        <span className="ch-num">{isPoem ? '§' : 'CH'}{i + 1}</span>
                                                        <h3 title={ch.chapterTitle}>{ch.chapterTitle?.replace(/\.+[\s\d]*$/, '').trim() || (isPoem ? 'Section Synthesis' : 'Untitled Segment')}</h3>
                                                        <span className="ch-words">{ch.wordCount || 0} WORDS</span>
                                                    </div>
                                                    <div className="ch-content">
                                                        {isQuotaError ? (
                                                            <div className="alert alert-warning" style={{ margin: 0 }}>
                                                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
                                                                <div>
                                                                    <strong>Analysis Unavailable:</strong> The AI provider's API quota was exceeded during processing. Please try again later when quotas reset.
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <>
                                                                <div className="ch-text">{ch.summary}</div>
                                                                <div className="ch-audio-tool">
                                                                    <AudioPlayer text={ch.summary} label="Review Segment Audio" />
                                                                </div>
                                                            </>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <div className="empty-topic-state">
                                        <BookOpen size={48} className="empty-icon-ghost" />
                                        <h3>No Segmentation Data</h3>
                                        <p>The neural engine has not yet isolated specific segments or chapters for this text.</p>
                                    </div>
                                )}
                            </motion.div>
                        )}

                        {activeTab === 'characters' && (
                            <motion.div
                                key="characters"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.2 }}
                            >
                                <h2 className="section-title">Entity Intelligence & Mapping</h2>
                                {book.characters && book.characters.length > 0 ? (
                                    <div className="entity-grid">
                                        {book.characters.map((char, i) => (
                                            <div key={i} className="entity-card-3d-wrap">
                                                <div className="entity-card glass-panel-sm">
                                                    <div className="entity-avatar">
                                                        <span className="avatar-char">{char.name.charAt(0)}</span>
                                                    </div>
                                                    <div className="entity-details">
                                                        <div className="entity-header">
                                                            <h3>{char.name}</h3>
                                                            <span className={`role-tag ${char.role}`}>{char.role?.toUpperCase()}</span>
                                                        </div>
                                                        <p className="entity-desc">{char.description}</p>
                                                        {char.appearances && char.appearances.length > 0 && (
                                                            <div className="entity-mapping">
                                                                <span className="mapping-label">APPEARANCES:</span>
                                                                <div className="mapping-chips">
                                                                    {char.appearances.map(a => <span key={a} className="chip">S{a}</span>)}
                                                                </div>
                                                            </div>
                                                        )}
                                                        {char.keywords && char.keywords.length > 0 && (
                                                            <div className="entity-traits">
                                                                {char.keywords.map(k => <span key={k} className="trait">#{k}</span>)}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="empty-topic-state">
                                        <Users size={48} className="empty-icon-ghost" />
                                        <h3>No Entities Detected</h3>
                                        <p>The system is currently extracting character profiles and entity relationships.</p>
                                    </div>
                                )}
                            </motion.div>
                        )}

                        {activeTab === 'graph' && (
                            <motion.div
                                key="graph"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.2 }}
                            >
                                <h2 className="section-title">Interdimensional Entity Mapping</h2>
                                {book.characters && book.characters.length > 0 ? (
                                    <>
                                        <CharacterGraph
                                            characters={book.characters}
                                            relationships={book.relationships || []}
                                        />

                                        <div className="relationship-matrix mt-5">
                                            <h3 className="sub-section-title">Relationship Log</h3>
                                            {book.relationships && book.relationships.length > 0 ? (
                                                <div className="matrix-list">
                                                    {book.relationships.map((rel, i) => (
                                                        <div key={i} className="rel-row glass-panel-sm">
                                                            <div className="rel-entities">
                                                                <span className="ent">{rel.source}</span>
                                                                <span className="arrow">⟷</span>
                                                                <span className="ent">{rel.target}</span>
                                                            </div>
                                                            <div className="rel-details">
                                                                <span className="rel-label">{rel.relationship}</span>
                                                                <p className="rel-desc">{rel.description}</p>
                                                            </div>
                                                            <span className={`rel-type-tag ${rel.type}`}>{rel.type?.toUpperCase()}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <div className="empty-topic-state">
                                                    <Activity size={32} className="empty-icon-ghost" />
                                                    <p>No specific relationships verified yet.</p>
                                                </div>
                                            )}
                                        </div>
                                    </>
                                ) : (
                                    <div className="empty-topic-state">
                                        <Activity size={48} className="empty-icon-ghost" />
                                        <h3>No Graph Data</h3>
                                        <p>Entity relationships have not yet been mapped by the neural engine.</p>
                                    </div>
                                )}
                            </motion.div>
                        )}

                        {activeTab === 'audio' && (
                            <motion.div
                                key="audio"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                transition={{ duration: 0.3 }}
                                className="audio-command-center"
                            >
                                <h2 className="section-title">Neural Audio Brief</h2>
                                {book.audioSummary?.hasAudio ? (
                                    <div className="audio-command-center glass-panel">
                                        <AudioPlayer bookId={book._id} url={book.audioUrl} text={book.audioSummary.audioText} />
                                        <div className="transcript-preview">
                                            <h4>Transcript Preview</h4>
                                            <p>{book.audioSummary.audioText}</p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="empty-state-mini">Audio brief currently unavailable in system cache.</div>
                                )}
                            </motion.div>
                        )}

                        {activeTab === 'quiz' && (
                            <motion.div
                                key="quiz"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.2 }}
                            >
                                <h2 className="section-title">Academic Knowledge Assessment</h2>
                                <div className="quiz-container-academic">
                                    {book.quiz && book.quiz.length > 0 ? (
                                        book.quiz.map((q, i) => (
                                            <div key={i} className="quiz-item glass-panel-sm">
                                                <h3 className="quiz-question">Q{i + 1}: {q.question}</h3>
                                                <div className="quiz-options">
                                                    {q.options.map((opt, oi) => (
                                                        <div key={oi} className="quiz-option">
                                                            <span className="option-marker">{String.fromCharCode(65 + oi)}</span>
                                                            <span className="option-text">{opt}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                                <div className="quiz-reveal-section">
                                                    <details className="quiz-solution">
                                                        <summary className="btn btn-sm btn-outline">Reveal Answer</summary>
                                                        <div className="solution-payload">
                                                            <div className="ans">CORRECT: {q.answer}</div>
                                                            <p className="expl">{q.explanation}</p>
                                                        </div>
                                                    </details>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="empty-state-mini">Neural assessment modules still generating...</div>
                                    )}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </motion.div>
    );
};

export default BookDetails;
