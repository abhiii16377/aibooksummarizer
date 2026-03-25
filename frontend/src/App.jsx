import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import UploadBook from './pages/UploadBook';
import BookDetails from './pages/BookDetails';
import CharacterMap from './pages/CharacterMap';
import Home from './pages/Home';
import StarfieldBackground from './components/StarfieldBackground';
import CustomCursor from './components/CustomCursor';
import FloatingBot from './components/FloatingBot';
import ErrorBoundary from './components/ErrorBoundary';
import './App.css';

/**
 * Main App Component
 * Handles routing and global layout
 */
function App() {
    return (
        <AuthProvider>
            <Router>
                <div className="app">
                    <StarfieldBackground />
                    <ErrorBoundary>
                        <CustomCursor />
                    </ErrorBoundary>
                    <ErrorBoundary>
                        <FloatingBot />
                    </ErrorBoundary>
                    <Navbar />
                    <main className="main-content">
                        <Routes>
                            {/* Public Routes */}
                            <Route path="/login" element={<Login />} />
                            <Route path="/register" element={<Register />} />

                            {/* Protected Routes */}
                            <Route
                                path="/dashboard"
                                element={
                                    <PrivateRoute>
                                        <Dashboard />
                                    </PrivateRoute>
                                }
                            />
                            <Route
                                path="/upload"
                                element={
                                    <PrivateRoute>
                                        <UploadBook />
                                    </PrivateRoute>
                                }
                            />
                            <Route
                                path="/book/:id"
                                element={
                                    <PrivateRoute>
                                        <BookDetails />
                                    </PrivateRoute>
                                }
                            />
                            <Route
                                path="/book/:id/characters"
                                element={
                                    <PrivateRoute>
                                        <CharacterMap />
                                    </PrivateRoute>
                                }
                            />

                            {/* Default Route */}
                            <Route path="/" element={<Home />} />

                            {/* 404 Route */}
                            <Route path="*" element={<Navigate to="/dashboard" replace />} />
                        </Routes>
                    </main>
                </div>
            </Router>
        </AuthProvider>
    );
}

export default App;
