import { useState, useEffect, useMemo, useCallback, memo } from 'react';
import { Link } from 'react-router-dom';
import { booksAPI, collectionsAPI } from '../services/api';
import ProgressCard from '../components/ProgressCard';
import { Book, FileText, Image, Trash2, Clock, BarChart2, Plus, ArrowRight, Library, Search, BookOpen, Feather, RotateCcw, FolderPlus, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import './Dashboard.css';

// Simple debounce hook
const useDebounce = (value, delay) => {
    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);
        return () => clearTimeout(handler);
    }, [value, delay]);

    return debouncedValue;
};

// Memoized Status Badge Component
const StatusBadge = memo(({ status }) => {
    const badges = {
        pending: <span className="badge badge-warning">Queue</span>,
        processing: <span className="badge badge-info">Analyzing</span>,
        completed: <span className="badge badge-success">Active</span>,
        failed: <span className="badge badge-error">Error</span>,
    };
    return badges[status] || badges.pending;
});
StatusBadge.displayName = 'StatusBadge';

// Memoized Book Card Component
const BookCard = memo(({ book, onDelete, onRetry }) => {
    const getIconForType = (type) => {
        return type === 'poem' ? <FileText size={18} /> : <Book size={18} />;
    };

    const getIconForMimeType = (mimeType) => {
        if (!mimeType) return <FileText size={16} />;
        if (mimeType.includes('pdf')) return <FileText size={16} />;
        if (mimeType.includes('word')) return <FileText size={16} />;
        if (mimeType.includes('image')) return <Image size={16} />;
        return <FileText size={16} />;
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    const getStatusBadge = (status) => {
        const badges = {
            pending: <span className="badge badge-warning">Queue</span>,
            processing: <span className="badge badge-info">Analyzing</span>,
            completed: <span className="badge badge-success">Active</span>,
            failed: <span className="badge badge-error">Error</span>,
        };
        return badges[status] || badges.pending;
    };

    const handleDelete = useCallback((e) => {
        e.preventDefault();
        onDelete(book._id);
    }, [book._id, onDelete]);

    const handleRetry = useCallback((e) => {
        e.preventDefault();
        onRetry(book._id);
    }, [book._id, onRetry]);

    return (
        <motion.div
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.3 }}
            className="book-card glass-card"
        >
            <div className="book-card-header">
                <div className="book-type-badge">
                    {getIconForType(book.type)}
                    <span>{book.type.toUpperCase()}</span>
                </div>
                {getStatusBadge(book.processingStatus)}
                <button
                    onClick={handleDelete}
                    className="btn-icon-danger-card"
                    title="Delete"
                >
                    <Trash2 size={16} />
                </button>
            </div>

            <div className="book-card-body">
                <h3 className="book-title" title={book.title}>{book.title}</h3>
                <p className="book-author">By {book.author}</p>

                <div className="book-meta">
                    <div className="meta-item">
                        {getIconForMimeType(book.mimeType)}
                        <span>{book.mimeType?.split('/')[1]?.toUpperCase() || 'DATA'}</span>
                    </div>
                    <div className="meta-item">
                        <Clock size={14} />
                        <span>{formatDate(book.createdAt)}</span>
                    </div>
                </div>

                {book.processingStatus === 'completed' && (
                    <div className="book-insights">
                        <div className="insight-item">
                            <span className="insight-count">{book.chapters?.length || 0}</span>
                            <span className="insight-label">Parts</span>
                        </div>
                        <div className="insight-item">
                            <span className="insight-count">{book.characters?.length || 0}</span>
                            <span className="insight-label">Entities</span>
                        </div>
                        <div className="insight-item">
                            <span className="insight-count">{book.wordCount ? (book.wordCount / 1000).toFixed(1) + 'k' : '—'}</span>
                            <span className="insight-label">Words</span>
                        </div>
                    </div>
                )}
            </div>

            <div className="book-card-footer">
                {book.processingStatus === 'completed' ? (
                    <Link
                        to={`/book/${book._id}`}
                        className="btn btn-primary btn-sm btn-block"
                    >
                        <BarChart2 size={16} />
                        View Analysis
                    </Link>
                ) : book.processingStatus === 'failed' ? (
                    <div className="status-container">
                        <ProgressCard
                            status="failed"
                            progress={book.progress || 0}
                            text={book.progressText}
                            language={book.language}
                        />
                        <button
                            onClick={handleRetry}
                            className="btn btn-primary btn-sm btn-block mt-2"
                        >
                            <RotateCcw size={16} />
                            Retry Processing
                        </button>
                    </div>
                ) : (
                    <div className="status-container">
                        <ProgressCard
                            status={book.processingStatus}
                            progress={book.progress || 0}
                            text={book.progressText}
                            language={book.language}
                        />
                    </div>
                )}
            </div>
        </motion.div>
    );
});
BookCard.displayName = 'BookCard';

/**
 * Dashboard Page
 * Displays all books uploaded by the user with professional UI
 */
const Dashboard = () => {
    const [books, setBooks] = useState([]);
    const [collections, setCollections] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const [showCollections, setShowCollections] = useState(false);
    const [showNewCollection, setShowNewCollection] = useState(false);
    const [newCollectionName, setNewCollectionName] = useState('');
    const [activeCollection, setActiveCollection] = useState(null);

    // Debounce search query
    const debouncedSearch = useDebounce(searchQuery, 300);

    // Memoized fetch books function
    const fetchBooks = useCallback(async () => {
        try {
            // Don't set loading true on refresh
            const response = await booksAPI.getBooks();
            
            // Validate response structure - API service returns response.data directly
            // Backend returns: { success: true, count: X, data: { books: [...] } }
            // API service returns response.data, so we access response.data.books
            if (response && response.success && response.data && Array.isArray(response.data.books)) {
                setBooks(response.data.books);
                setError('');
            } else {
                console.error('Invalid response structure:', response);
                setError('Failed to load library data - invalid response');
            }
        } catch (err) {
            console.error('Error fetching books:', err);
            
            // Provide more specific error messages
            if (err.code === 'ERR_NETWORK' || err.message === 'Network Error') {
                setError('Unable to connect to server. Please ensure the backend is running.');
            } else if (err.response) {
                if (err.response.status === 401) {
                    setError('Session expired. Please log in again.');
                } else if (err.response.status === 500) {
                    setError('Server error. Please try again later.');
                } else {
                    setError(`Failed to load library data: ${err.response.data?.message || 'Unknown error'}`);
                }
            } else {
                setError('Failed to load library data');
            }
        } finally {
            setLoading(false);
        }
    }, []);

    // Memoized fetch collections function
    const fetchCollections = useCallback(async () => {
        try {
            const response = await collectionsAPI.getCollections();
            
            // Validate response structure - API service returns response.data directly
            // Backend returns: { success: true, count: X, data: { collections: [...] } }
            // API service returns response.data, so we access response.data.collections
            if (response && response.success && response.data && Array.isArray(response.data.collections)) {
                setCollections(response.data.collections);
            } else {
                console.error('Invalid collections response:', response);
            }
        } catch (err) {
            console.error('Error fetching collections:', err);
            // Collections errors are less critical, don't set main error
        }
    }, []);

    // Initial data fetch
    useEffect(() => {
        let mounted = true;
        const loadData = async () => {
            setLoading(true);
            if (mounted) {
                await Promise.all([fetchBooks(), fetchCollections()]);
            }
        };
        loadData();
        return () => { mounted = false; };
    }, [fetchBooks, fetchCollections]);

    // Auto-refresh when books are processing - reduced frequency
    useEffect(() => {
        const hasProcessingBooks = books.some(
            book => book.processingStatus === 'processing' || book.processingStatus === 'pending'
        );

        if (!hasProcessingBooks) return;

        const interval = setInterval(() => {
            fetchBooks();
        }, 5000); // Reduced from 3s to 5s

        return () => clearInterval(interval);
    }, [books, fetchBooks]);

    // Handle search with debounce
    const handleSearch = useCallback(async (e) => {
        const query = e.target.value;
        setSearchQuery(query);
    }, []);

    // Debounced search effect
    useEffect(() => {
        if (debouncedSearch.length < 2) {
            setIsSearching(false);
            setSearchResults([]);
            return;
        }

        setIsSearching(true);
        const searchBooks = async () => {
            try {
                const response = await booksAPI.searchBooks(debouncedSearch);
                // API service returns response.data directly
                // Backend returns: { success: true, count: X, data: { books: [...] } }
                // So we access response.data.books
                if (response && response.success && response.data && Array.isArray(response.data.books)) {
                    setSearchResults(response.data.books);
                } else {
                    setSearchResults([]);
                }
            } catch (err) {
                console.error('Search error:', err);
                setSearchResults([]);
            }
        };

        const timeoutId = setTimeout(searchBooks, 300);
        return () => clearTimeout(timeoutId);
    }, [debouncedSearch]);

    // Memoized callbacks
    const handleCreateCollection = useCallback(async () => {
        if (!newCollectionName.trim()) return;

        try {
            await collectionsAPI.createCollection({ name: newCollectionName });
            setNewCollectionName('');
            setShowNewCollection(false);
            fetchCollections();
        } catch (err) {
            console.error('Error creating collection:', err);
            alert('Failed to create collection');
        }
    }, [newCollectionName, fetchCollections]);

    const handleDelete = useCallback(async (bookId) => {
        if (!window.confirm('Are you sure you want to remove this item from your library?')) {
            return;
        }

        try {
            await booksAPI.deleteBook(bookId);
            setBooks(prev => prev.filter((book) => book._id !== bookId));
        } catch (err) {
            console.error('Error deleting book:', err);
            alert('Failed to delete book');
        }
    }, []);

    const handleRetry = useCallback(async (bookId) => {
        if (!window.confirm('Retry processing this book? Make sure you have a valid API key configured.')) {
            return;
        }

        try {
            await booksAPI.retryProcessing(bookId);
            fetchBooks();
        } catch (err) {
            console.error('Error retrying book:', err);
            alert('Failed to retry processing: ' + (err.response?.data?.message || err.message));
        }
    }, [fetchBooks]);

    // Memoized computed values
    const displayedBooks = useMemo(() => {
        return isSearching ? searchResults : books;
    }, [isSearching, searchResults, books]);

    const totalChapters = useMemo(() => {
        return books.reduce((acc, b) => acc + (b.chapters?.length || 0), 0);
    }, [books]);

    const poemCount = useMemo(() => {
        return books.filter(b => b.type === 'poem').length;
    }, [books]);

    const clearSearch = useCallback(() => {
        setSearchQuery('');
        setIsSearching(false);
    }, []);

    if (loading) {
        return (
            <div className="dashboard-page">
                <div className="container">
                    <div className="spinner"></div>
                </div>
            </div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="dashboard-page classical-theme"
        >
            <div className="container">
                {/* Hero Section */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    className="dashboard-hero input-group glass-panel classical-hero"
                >
                    <div className="hero-content">
                        <div className="hero-text">
                            <h1><span className="text-gradient">Scholar's Library</span></h1>
                            <p className="hero-description">
                                Welcome to your personal literary sanctuary.
                                Manage your collection and initiate profound analysis of your texts.
                            </p>
                            <div className="hero-stats">
                                <div className="hero-stat glass-card classical-stat">
                                    <span className="stat-num">{books.length}</span>
                                    <span className="stat-txt">Volumes</span>
                                </div>
                                <div className="hero-stat glass-card classical-stat">
                                    <span className="stat-num">{totalChapters}</span>
                                    <span className="stat-txt">Chapters</span>
                                </div>
                                <div className="hero-stat glass-card classical-stat">
                                    <span className="stat-num">{poemCount}</span>
                                    <span className="stat-txt">Poems</span>
                                </div>
                            </div>
                        </div>
                        <div className="hero-actions">
                            <span className="action-hint">Add to your collection</span>
                            <Link to="/upload" className="btn btn-primary classical-btn">
                                <Plus size={20} />
                                <span className="btn-text">Add Book</span>
                            </Link>
                        </div>
                    </div>
                    <div className="classical-corner top-left"></div>
                    <div className="classical-corner top-right"></div>
                    <div className="classical-corner bottom-left"></div>
                    <div className="classical-corner bottom-right"></div>
                </motion.div>

                <div className="dashboard-section-header">
                    <div className="section-title">
                        <Library size={24} className="text-primary" />
                        <h2>Your Collection</h2>
                    </div>
                    <div className="section-controls">
                        <div className="search-box classical-search">
                            <Search size={16} />
                            <input
                                type="text"
                                placeholder="Search library..."
                                value={searchQuery}
                                onChange={handleSearch}
                            />
                            {searchQuery && (
                                <button onClick={clearSearch}>
                                    <X size={16} />
                                </button>
                            )}
                        </div>
                        <button
                            className="btn btn-outline classical-btn"
                            onClick={() => setShowCollections(!showCollections)}
                        >
                            <FolderPlus size={18} />
                            Collections
                        </button>
                    </div>
                </div>

                {/* Collections Panel */}
                {showCollections && (
                    <div className="collections-panel glass-panel mb-4">
                        <div className="collections-header">
                            <h3>Collections</h3>
                            <button
                                className="btn btn-sm btn-primary"
                                onClick={() => setShowNewCollection(true)}
                            >
                                <Plus size={16} /> New
                            </button>
                        </div>

                        {showNewCollection && (
                            <div className="new-collection-form">
                                <input
                                    type="text"
                                    placeholder="Collection name"
                                    value={newCollectionName}
                                    onChange={(e) => setNewCollectionName(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && handleCreateCollection()}
                                />
                                <button onClick={handleCreateCollection} className="btn btn-sm btn-primary">
                                    Create
                                </button>
                                <button onClick={() => setShowNewCollection(false)} className="btn btn-sm">
                                    Cancel
                                </button>
                            </div>
                        )}

                        <div className="collections-list">
                            <button
                                className={`collection-item ${!activeCollection ? 'active' : ''}`}
                                onClick={() => setActiveCollection(null)}
                            >
                                <Library size={16} />
                                All Books ({books.length})
                            </button>
                            {collections.map(collection => (
                                <button
                                    key={collection._id}
                                    className={`collection-item ${activeCollection?._id === collection._id ? 'active' : ''}`}
                                    onClick={() => setActiveCollection(collection)}
                                    style={{ borderLeftColor: collection.coverColor }}
                                >
                                    <FolderPlus size={16} />
                                    {collection.name} ({collection.bookCount || 0})
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {error && <div className="alert alert-error">{error}</div>}

                {books.length === 0 ? (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.2 }}
                        className="empty-state glass-panel classical-empty"
                    >
                        <div className="empty-icon-wrapper classical-empty-icon">
                            <BookOpen size={48} />
                        </div>
                        <h2>Your Library Awaits</h2>
                        <p>Begin your literary journey by adding a book or poem for analysis.</p>
                        <Link to="/upload" className="btn btn-primary btn-lg classical-btn">
                            <Plus size={20} />
                            Add Your First Book
                        </Link>
                    </motion.div>
                ) : (
                    <motion.div layout className="books-grid grid-3">
                        <AnimatePresence>
                            {displayedBooks.map((book) => (
                                <BookCard
                                    key={book._id}
                                    book={book}
                                    onDelete={handleDelete}
                                    onRetry={handleRetry}
                                />
                            ))}
                        </AnimatePresence>
                    </motion.div>
                )}
            </div>
        </motion.div>
    );
};

export default Dashboard;
