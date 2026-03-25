import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { booksAPI } from '../services/api';
import './CharacterMap.css';

const CharacterMap = () => {
    const { id } = useParams();
    const [book, setBook] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedChar, setSelectedChar] = useState(null);
    const [viewMode, setViewMode] = useState('list'); // 'list' or 'graph'

    useEffect(() => {
        const fetchBook = async () => {
            try {
                const res = await booksAPI.getBook(id);
                if (res.success) {
                    setBook(res.data.book);
                    if (res.data.book.characters?.length > 0) {
                        setSelectedChar(res.data.book.characters[0]);
                    }
                }
            } catch (error) {
                console.error('Error fetching book:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchBook();
    }, [id]);

    if (loading) {
        return (
            <div className="loading-container">
                <div className="loader"></div>
                <p>Loading character map...</p>
            </div>
        );
    }

    if (!book || !book.characters || book.characters.length === 0) {
        return (
            <div className="empty-state">
                <h2>No Characters Found</h2>
                <p>Character analysis is not available for this book (it might be a poem or abstract text).</p>
            </div>
        );
    }

    // Role-based colors
    const getRoleColor = (role) => {
        const r = (role || '').toLowerCase();
        if (r.includes('protagonist') || r.includes('hero')) return '#00dfd8'; // Cyan
        if (r.includes('antagonist') || r.includes('villain')) return '#ff0080'; // Pink
        return '#7928ca'; // Purple
    };

    /**
     * Graph Visualization Component
     * Draws nodes in a circle
     */
    const GraphView = () => {
        const chars = book.characters;
        const centerX = 300;
        const centerY = 250;
        const radius = 180;

        return (
            <div className="graph-container">
                <svg width="600" height="500" viewBox="0 0 600 500">
                    {/* Links (All connected to center for now, or to each other) */}
                    {chars.map((char, i) => {
                        const angle = (i / chars.length) * 2 * Math.PI;
                        const x = centerX + radius * Math.cos(angle);
                        const y = centerY + radius * Math.sin(angle);

                        return (
                            <line
                                key={`link-${i}`}
                                x1={centerX}
                                y1={centerY}
                                x2={x}
                                y2={y}
                                stroke="rgba(255,255,255,0.1)"
                                strokeWidth="1"
                            />
                        );
                    })}

                    {/* Center Node (Book Title) */}
                    <circle cx={centerX} cy={centerY} r={50} fill="#2a2a2a" stroke="#fff" strokeWidth="2" />
                    <text x={centerX} y={centerY} textAnchor="middle" fill="#fff" fontSize="10" dy=".3em">
                        {book.title.substring(0, 15)}...
                    </text>

                    {/* Character Nodes */}
                    {chars.map((char, i) => {
                        const angle = (i / chars.length) * 2 * Math.PI;
                        const x = centerX + radius * Math.cos(angle);
                        const y = centerY + radius * Math.sin(angle);
                        const isSelected = selectedChar?.name === char.name;

                        return (
                            <g
                                key={i}
                                onClick={() => setSelectedChar(char)}
                                style={{ cursor: 'pointer' }}
                                className="node-group"
                            >
                                <circle
                                    cx={x}
                                    cy={y}
                                    r={isSelected ? 35 : 25}
                                    fill={getRoleColor(char.role)}
                                    opacity={0.8}
                                    stroke={isSelected ? '#fff' : 'none'}
                                    strokeWidth="3"
                                    className="node-circle"
                                />
                                <text
                                    x={x}
                                    y={y}
                                    dy=".3em"
                                    textAnchor="middle"
                                    fill="#fff"
                                    fontSize="10"
                                    fontWeight="bold"
                                    pointerEvents="none"
                                >
                                    {char.name ? char.name.split(' ')[0] : 'Unknown'}
                                </text>
                            </g>
                        );
                    })}
                </svg>
            </div>
        );
    };

    return (
        <div className="character-map-page fade-in">
            <header className="page-header">
                <div>
                    <h1>Character Map</h1>
                    <p className="subtitle">Visualizing relationships in "{book.title}"</p>
                </div>
                <div className="view-toggle">
                    <button
                        className={`toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
                        onClick={() => setViewMode('list')}
                    >
                        List View
                    </button>
                    <button
                        className={`toggle-btn ${viewMode === 'graph' ? 'active' : ''}`}
                        onClick={() => setViewMode('graph')}
                    >
                        Graph View
                    </button>
                </div>
            </header>

            <div className={`map-content ${viewMode === 'graph' ? 'graph-mode' : ''}`}>
                {/* List View / Sidebar */}
                <div className="characters-list" style={{ display: viewMode === 'graph' ? 'none' : 'block' }}>
                    {book.characters.map((char, index) => (
                        <div
                            key={index}
                            className={`character-card-mini ${selectedChar?.name === char.name ? 'active' : ''}`}
                            onClick={() => setSelectedChar(char)}
                            style={{ borderLeft: `4px solid ${getRoleColor(char.role)}` }}
                        >
                            <h4>{char.name}</h4>
                            <span className="role-badge" style={{ background: `${getRoleColor(char.role)}40`, color: getRoleColor(char.role) }}>
                                {char.role}
                            </span>
                        </div>
                    ))}
                </div>

                {/* Graph View Container */}
                {viewMode === 'graph' && (
                    <div className="graph-wrapper">
                        <GraphView />
                    </div>
                )}

                {/* Detail Panel */}
                <div className="character-detail-panel glass-card">
                    {selectedChar ? (
                        <>
                            <div className="detail-header" style={{ background: `linear-gradient(to right, ${getRoleColor(selectedChar.role)}, transparent)` }}>
                                <h2>{selectedChar.name}</h2>
                                <span className="role-tag">{selectedChar.role}</span>
                            </div>
                            <div className="detail-body">
                                <h3>Description</h3>
                                <p>{selectedChar.description}</p>
                                {/* Placeholder for relationships if available later */}
                            </div>
                        </>
                    ) : (
                        <div className="select-prompt">
                            <p>Select a character to view details</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CharacterMap;
