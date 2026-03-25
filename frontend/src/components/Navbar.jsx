import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, UploadCloud, LogOut, User, Key, UserPlus } from 'lucide-react';
import CosmicIcon from './CosmicIcon';
import './Navbar.css';

/**
 * Navbar Component
 * Professional navigation bar with glassmorphism and Lucide icons
 */
const Navbar = () => {
    const { user, isAuthenticated, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="navbar cosmic-theme">
            <div className="container navbar-container">
                <Link to="/" className="navbar-brand">
                    <div className="brand-logo-container">
                        <CosmicIcon size="sm" />
                    </div>
                    <span className="brand-text">CosmicAI</span>
                </Link>

                <div className="navbar-menu">
                    {isAuthenticated() ? (
                        <>
                            <Link to="/dashboard" className="nav-link">
                                <LayoutDashboard size={18} />
                                <span>Dashboard</span>
                            </Link>
                            <Link to="/upload" className="nav-link">
                                <UploadCloud size={18} />
                                <span>Upload</span>
                            </Link>

                            <div className="nav-separator"></div>

                            <div className="nav-user-profile">
                                <div className="user-avatar-sm">
                                    <User size={16} />
                                </div>
                                <div className="user-info-sm">
                                    <span className="user-name">{user?.name || 'Researcher'}</span>
                                    <span className="user-status">Online</span>
                                </div>
                            </div>
                            <button onClick={handleLogout} className="btn-logout-icon" title="Sign Out">
                                <LogOut size={20} />
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="nav-link">
                                <Key size={18} />
                                <span>Login</span>
                            </Link>
                            <Link to="/register" className="btn btn-primary btn-sm">
                                <UserPlus size={16} />
                                <span>Register Access</span>
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
