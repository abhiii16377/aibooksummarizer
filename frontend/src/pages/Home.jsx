import { Link } from 'react-router-dom';
import { Brain, Headphones, PenTool, ArrowRight, BookOpen, Sparkles, Zap, Globe, Orbit, Star, Rocket, Circle } from 'lucide-react';
import { useState, useEffect } from 'react';
import './Home.css';

/**
 * Home Page / Landing Page
 * Cosmic AI - 3D Space Theme with Stars
 */
const Home = () => {
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
    const [cardsVisible, setCardsVisible] = useState(false);
    const [isOnline, setIsOnline] = useState(navigator.onLine);

    useEffect(() => {
        const handleMouseMove = (e) => {
            setMousePosition({
                x: (e.clientX / window.innerWidth - 0.5) * 20,
                y: (e.clientY / window.innerHeight - 0.5) * 20
            });
        };

        const handleScroll = () => {
            const section = document.querySelector('.cosmic-features-section');
            if (section) {
                const rect = section.getBoundingClientRect();
                if (rect.top < window.innerHeight * 0.8) {
                    setCardsVisible(true);
                }
            }
        };

        const handleOnline = () => setIsOnline(true);
        const handleOffline = () => setIsOnline(false);

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('scroll', handleScroll);
        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);
        handleScroll();

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('scroll', handleScroll);
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);

    return (
        <div className="home-page cosmic-home" style={{
            '--mouse-x': `${mousePosition.x}px`,
            '--mouse-y': `${mousePosition.y}px`
        }}>
            <div className="stars-overlay"></div>
            <div className="cosmic-bg-effects">
                <div className="nebula nebula-1"></div>
                <div className="nebula nebula-2"></div>
                <div className="particles-field">
                    {Array.from({ length: 40 }).map((_, i) => (
                        <div key={i} className="particle" style={{
                            left: `${Math.random() * 100}%`,
                            top: `${Math.random() * 100}%`,
                            animationDelay: `${Math.random() * 5}s`,
                            animationDuration: `${3 + Math.random() * 4}s`
                        }}></div>
                    ))}
                </div>
            </div>

            <div className="home-hero">
                <div className="container">
                    <div className="hero-grid">
                        <div className="hero-text-block animate-fade-in">
                            <div className="system-status-indicator cosmic-status">
                                <span className={`pulse-dot cosmic-dot ${isOnline ? 'online' : 'offline'}`}></span>
                                <span className="status-text">{isOnline ? 'COSMIC AI ONLINE' : 'COSMIC AI OFFLINE'}</span>
                            </div>
                            <h1 className="hero-title">
                                Transform Books into <span className="text-gradient">Cosmic Insights</span>
                            </h1>
                            <p className="hero-lead">
                                Upload any book and discover character relationships, generate audio summaries,
                                and explore AI-powered analysis of your favorite stories.
                            </p>
                            <div className="hero-cta">
                                <Link to="/register" className="btn btn-primary btn-lg cosmic-btn-primary">
                                    <Zap size={20} />
                                    Get Started Free
                                </Link>
                                <Link to="/login" className="btn btn-secondary btn-lg cosmic-btn-secondary">
                                    <span>Sign In</span>
                                    <ArrowRight size={20} />
                                </Link>
                            </div>
                        </div>
                        <div className="hero-visual-block animate-fade-in" style={{
                            transform: `translate(${mousePosition.x * -0.5}px, ${mousePosition.y * -0.5}px)`
                        }}>
                            <div className="visual-core cosmic-core-3d">
                                <div className="core-sphere-outer">
                                    <div className="core-sphere-inner">
                                        <div className="sphere-glow"></div>
                                        <div className="sphere-core">
                                            <Brain size={56} className="text-gradient" />
                                        </div>
                                        <div className="sphere-rings">
                                            <div className="sphere-ring ring-h"></div>
                                            <div className="sphere-ring ring-v"></div>
                                            <div className="sphere-ring ring-d1"></div>
                                            <div className="sphere-ring ring-d2"></div>
                                        </div>
                                    </div>
                                </div>
                                <div className="core-content-3d">
                                    <h3 className="cosmic-title-3d">AI-Powered Analysis</h3>
                                    <p className="cosmic-tagline-3d">Explore the universe of your books</p>
                                    <div className="cosmic-features-3d">
                                        <div className="feature-item-3d cosmic-feature">
                                            <Globe size={16} />
                                            <span>Character Networks</span>
                                        </div>
                                        <div className="feature-item-3d cosmic-feature">
                                            <Headphones size={16} />
                                            <span>Audio Summaries</span>
                                        </div>
                                        <div className="feature-item-3d cosmic-feature">
                                            <Sparkles size={16} />
                                            <span>AI Quizzes</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="floating-icons">
                                    <div className="float-icon fi-1"><Orbit size={20} /></div>
                                    <div className="float-icon fi-2"><Zap size={18} /></div>
                                    <div className="float-icon fi-3"><Sparkles size={16} /></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <section className="features-section cosmic-features-section">
                <div className="floating-decorations">
                    <div className="decoration-star ds-1"><Star size={12} /></div>
                    <div className="decoration-star ds-2"><Star size={8} /></div>
                    <div className="decoration-star ds-3"><Star size={10} /></div>
                    <div className="decoration-galaxy dg-1"><Circle size={24} /></div>
                    <div className="decoration-galaxy dg-2"><Circle size={18} /></div>
                </div>
                <div className="container">
                    <div className="section-header-center">
                        <h2>Explore Literary Galaxies</h2>
                        <p>Advanced AI transforms your reading into interactive cosmic experiences</p>
                    </div>

                    <div className="features-grid grid-3">
                        <div className={`feature-card glass-card cosmic-feature-card ${cardsVisible ? 'visible' : ''}`}>
                            <div className="card-glow"></div>
                            <div className="f-icon-wrapper cosmic-f-icon">
                                <Brain size={32} />
                            </div>
                            <h3>Character Webs</h3>
                            <p>Visualize complex character relationships as interactive network graphs. Watch stories come alive through connected minds.</p>
                            <div className="card-cta">
                                <span>Explore Now</span>
                                <ArrowRight size={16} />
                            </div>
                        </div>
                        <div className={`feature-card glass-card cosmic-feature-card ${cardsVisible ? 'visible' : ''}`} style={{ animationDelay: '0.15s' }}>
                            <div className="card-glow"></div>
                            <div className="f-icon-wrapper cosmic-f-icon">
                                <Headphones size={32} />
                            </div>
                            <h3>Audio Summaries</h3>
                            <p>Listen to beautifully narrated summaries powered by advanced AI. Experience your favorite stories in a new dimension.</p>
                            <div className="card-cta">
                                <span>Listen Now</span>
                                <ArrowRight size={16} />
                            </div>
                        </div>
                        <div className={`feature-card glass-card cosmic-feature-card ${cardsVisible ? 'visible' : ''}`} style={{ animationDelay: '0.3s' }}>
                            <div className="card-glow"></div>
                            <div className="f-icon-wrapper cosmic-f-icon">
                                <PenTool size={32} />
                            </div>
                            <h3>Knowledge Quizzes</h3>
                            <p>Test your comprehension with AI-generated assessments from any book. Challenge yourself and track your progress.</p>
                            <div className="card-cta">
                                <span>Take Quiz</span>
                                <ArrowRight size={16} />
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;
