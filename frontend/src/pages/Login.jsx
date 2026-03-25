import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, LogIn, AlertCircle, Zap, Globe, BrainCircuit, Network } from 'lucide-react';
import './Auth.css';

const Login = () => {
    const [formData, setFormData] = useState({
        email: '',
        password: '',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login, socialLogin } = useAuth();
    const navigate = useNavigate();

    // Handle Google Redirect Callback (existing logic preserved)
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const token = params.get('token');
        const userDataStr = params.get('user');
        const err = params.get('error');

        if (token && userDataStr) {
            try {
                const userData = JSON.parse(decodeURIComponent(userDataStr));
                localStorage.setItem('token', token);
                localStorage.setItem('user', JSON.stringify(userData));
                window.location.href = '/dashboard';
            } catch (e) {
                console.error('Parse error', e);
            }
        }

        if (err) {
            if (err === 'google_config_missing') {
                setError('Google Sign-In is not configured. Please check .env.');
            } else {
                setError(`Authentication Failed: ${err.replace(/_/g, ' ')}`);
            }
        }
    }, []);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const res = await login(formData.email, formData.password);
            if (res.success) {
                navigate('/dashboard');
            } else {
                setError(res.message);
            }
        } catch (err) {
            setError('An unexpected error occurred');
        } finally {
            setLoading(false);
        }
    };

    const handleSocialLogin = async (provider) => {
        if (provider === 'Google') {
            window.location.href = '/api/auth/google';
            return;
        }

        setLoading(true);
        setError('');

        try {
            const socialData = {
                name: `Researcher via ${provider}`,
                email: `researcher@${provider.toLowerCase()}.com`,
                socialId: `social_${Math.random().toString(36).substring(7)}`,
                provider: provider
            };

            const res = await socialLogin(socialData);
            if (res.success) {
                navigate('/dashboard');
            } else {
                setError(res.message);
            }
        } catch (err) {
            setError(`Failed to authenticate via ${provider}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container cosmic-theme">
            <div className="auth-brand-section">
                <div className="brand-focus">
                    <h1><span className="text-gradient">CosmicAI</span></h1>
                    <p className="brand-tagline">Advanced Neural Analysis for Literary Synthesis. Unlock the depth of your documents.</p>
                </div>
                <div className="brand-features">
                    <div className="feature-item">
                        <div className="feature-icon-wrapper">
                            <BrainCircuit size={28} />
                        </div>
                        <div>
                            <h4>Neural Processing</h4>
                            <p>Multi-layered semantic extraction for deep context.</p>
                        </div>
                    </div>
                    <div className="feature-item">
                        <div className="feature-icon-wrapper">
                            <Network size={28} />
                        </div>
                        <div>
                            <h4>3D Visualization</h4>
                            <p>Interactive force-directed graphs for entity relationships.</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="auth-form-section">
                <div className="auth-card">
                    <div className="auth-header">
                        <h2>Welcome Back</h2>
                        <p>Sign in to access your research dashboard</p>
                    </div>

                    <form onSubmit={handleSubmit} className="auth-form">
                        {error && (
                            <div className="alert alert-error">
                                <AlertCircle size={20} />
                                <span>{error}</span>
                            </div>
                        )}

                        <div className="form-group">
                            <label className="form-label">Email Address</label>
                            <div className="input-with-icon" style={{ position: 'relative' }}>
                                <Mail size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                <input
                                    type="email"
                                    name="email"
                                    className="form-input"
                                    style={{ paddingLeft: '40px' }}
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="researcher@university.edu"
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Password</label>
                            <div className="input-with-icon" style={{ position: 'relative' }}>
                                <Lock size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                <input
                                    type="password"
                                    name="password"
                                    className="form-input"
                                    style={{ paddingLeft: '40px' }}
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="••••••••"
                                    required
                                />
                            </div>
                        </div>

                        <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                            {loading ? <div className="spinner-sm"></div> : (
                                <>
                                    <span>Initialize Session</span>
                                    <Zap size={18} />
                                </>
                            )}
                        </button>

                        <div className="social-login-separator">
                            <span>Or continue with</span>
                        </div>

                        <div className="social-login-grid">
                            <button type="button" onClick={() => handleSocialLogin('Google')} className="social-btn">
                                <span className="social-icon">G</span>
                                <span>Google</span>
                            </button>
                            {/* Simplified social options for cleaner look */}
                        </div>

                        <div className="auth-footer">
                            <p>New to CosmicAI? <Link to="/register">Create an account</Link></p>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Login;
