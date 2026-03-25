import React, { useMemo, useRef, useEffect, useState, useCallback } from 'react';
import ForceGraph3D from 'react-force-graph-3d';
import * as THREE from 'three';
import SpriteText from 'three-spritetext';
import { ZoomIn, ZoomOut, RotateCcw, X, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * 3D Character Relationship Graph with Professional UI
 */
const CharacterGraph = ({ characters = [], relationships = [] }) => {
    const fgRef = useRef();
    const containerRef = useRef();
    const [dimensions, setDimensions] = useState({ width: 800, height: 500 });
    const [isLoaded, setIsLoaded] = useState(false);
    const [selectedNode, setSelectedNode] = useState(null);
    const [selectedChapter, setSelectedChapter] = useState('All');

    // Extract available chapters from relationships (mocking temporal data if chapter isn't explicitly defined)
    const availableChapters = useMemo(() => {
        const chapters = new Set(['All']);
        (relationships || []).forEach(rel => {
            if (rel.chapter) chapters.add(rel.chapter);
        });
        return Array.from(chapters);
    }, [relationships]);

    // Format data for react-force-graph
    const graphData = useMemo(() => {
        // Create nodes from characters
        const nodes = (characters || []).map(char => ({
            id: char.name || String(char._id),
            name: char.name || 'Unknown',
            role: char.role || 'supporting',
            val: char.role === 'protagonist' ? 8 : char.role === 'antagonist' ? 6 : 4,
            description: char.description || '',
            keywords: char.keywords || []
        }));

        // Create links from relationships - try to match with character names
        const characterNames = nodes.map(n => n.name.toLowerCase());
        const links = (relationships || [])
            .map(rel => {
                const sourceName = rel.source || '';
                const targetName = rel.target || '';
                const sourceLower = sourceName.toLowerCase();
                const targetLower = targetName.toLowerCase();

                // Try to find matching character or use the name as-is
                const sourceExists = characterNames.some(n => n.includes(sourceLower) || sourceLower.includes(n));
                const targetExists = characterNames.some(n => n.includes(targetLower) || targetLower.includes(n));

                // If exact match not found, try partial match
                let source = sourceName;
                let target = targetName;

                if (!sourceExists) {
                    const partialMatch = nodes.find(n =>
                        n.name.toLowerCase().includes(sourceLower) || sourceLower.includes(n.name.toLowerCase())
                    );
                    if (partialMatch) source = partialMatch.name;
                }

                if (!targetExists) {
                    const partialMatch = nodes.find(n =>
                        n.name.toLowerCase().includes(targetLower) || targetLower.includes(n.name.toLowerCase())
                    );
                    if (partialMatch) target = partialMatch.name;
                }

                return {
                    source,
                    target,
                    label: rel.relationship || '',
                    type: rel.type || 'neutral',
                    description: rel.description || '',
                    chapter: rel.chapter || 'All'
                };
            })
            .filter(link => link.source && link.target && link.source !== link.target)
            .filter(link => selectedChapter === 'All' || link.chapter === selectedChapter || link.chapter === 'All');

        return { nodes, links };
    }, [characters, relationships, selectedChapter]);

    // Handle responsiveness
    useEffect(() => {
        const updateDimensions = () => {
            if (containerRef.current) {
                setDimensions({
                    width: containerRef.current.offsetWidth || 800,
                    height: 480
                });
            }
        };

        updateDimensions();
        window.addEventListener('resize', updateDimensions);
        return () => window.removeEventListener('resize', updateDimensions);
    }, []);

    // Controls
    const zoomIn = useCallback(() => {
        if (fgRef.current) {
            const dist = fgRef.current.cameraPosition().z;
            fgRef.current.cameraPosition({ z: dist * 0.7 }, null, 500);
        }
    }, []);

    const zoomOut = useCallback(() => {
        if (fgRef.current) {
            const dist = fgRef.current.cameraPosition().z;
            fgRef.current.cameraPosition({ z: dist * 1.5 }, null, 500);
        }
    }, []);

    const resetView = useCallback(() => {
        if (fgRef.current) {
            fgRef.current.zoomToFit(800, 100);
        }
    }, []);

    const getNodeColor = (node) => {
        switch (node.role?.toLowerCase()) {
            case 'protagonist': return '#8b5cf6'; // Primary Purple
            case 'antagonist': return '#ef4444'; // Red
            case 'supporting': return '#10b981'; // Green
            case 'neutral': return '#64748b'; // Slate
            default: return '#94a3b8';
        }
    };

    const getLinkColor = (link) => {
        const label = (link.label || link.type || '').toLowerCase();
        if (label.includes('friend') || label.includes('love') || label.includes('family') || label.includes('ally')) {
            return 'rgba(16, 185, 129, 0.8)';
        }
        if (label.includes('enemy') || label.includes('hate') || label.includes('rival') || label.includes('kill')) {
            return 'rgba(239, 68, 68, 0.8)';
        }
        if (label.includes('family') || label.includes('parent') || label.includes('child') || label.includes('sibling')) {
            return 'rgba(251, 191, 36, 0.8)';
        }
        if (label.includes('romantic') || label.includes('lover') || label.includes('wife') || label.includes('husband')) {
            return 'rgba(236, 72, 153, 0.8)';
        }
        if (label.includes('mentor') || label.includes('teacher') || label.includes('student')) {
            return 'rgba(59, 130, 246, 0.8)';
        }
        if (label.includes('professional') || label.includes('work') || label.includes('business')) {
            return 'rgba(99, 102, 241, 0.8)';
        }
        return 'rgba(255, 255, 255, 0.3)';
    };

    // Custom node visualization with glowing effect
    const nodeThreeObject = React.useCallback((node) => {
        const group = new THREE.Group();

        // Main Node Sphere with glow
        const geometry = new THREE.SphereGeometry(node.val, 32, 32);
        const material = new THREE.MeshPhongMaterial({
            color: getNodeColor(node),
            transparent: true,
            opacity: 0.95,
            shininess: 100,
            emissive: getNodeColor(node),
            emissiveIntensity: 0.3
        });
        const sphere = new THREE.Mesh(geometry, material);
        group.add(sphere);

        // Outer glow sphere
        const glowGeometry = new THREE.SphereGeometry(node.val * 1.3, 32, 32);
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: getNodeColor(node),
            transparent: true,
            opacity: 0.2
        });
        const glowSphere = new THREE.Mesh(glowGeometry, glowMaterial);
        group.add(glowSphere);

        // Name Sprite
        const sprite = new SpriteText(node.name);
        sprite.color = '#ffffff';
        sprite.textHeight = 5;
        sprite.fontWeight = 'bold';
        sprite.fontFace = 'Arial, sans-serif';
        sprite.position.y = node.val + 6;
        group.add(sprite);

        return group;
    }, []);

    // Custom link visualization
    const linkThreeObject = React.useCallback((link) => {
        const sprite = new SpriteText(link.label);
        sprite.color = '#cbd5e1';
        sprite.textHeight = 3;
        sprite.padding = 3;
        sprite.fontFace = 'Arial, sans-serif';
        return sprite;
    }, []);

    // Position link labels at midpoint
    const linkPositionUpdate = React.useCallback((sprite, { start, end }) => {
        const middlePos = Object.assign(...['x', 'y', 'z'].map(c => ({
            [c]: start[c] + (end[c] - start[c]) / 2
        })));
        Object.assign(sprite.position, middlePos);
    }, []);

    // Handle node click
    const handleNodeClick = React.useCallback((node) => {
        setSelectedNode(node);
        if (fgRef.current) {
            const distance = 80; // Closer distance for inspector view
            const distRatio = 1 + distance / Math.hypot(node.x || 0, node.y || 0, node.z || 0);

            fgRef.current.cameraPosition(
                {
                    x: (node.x || 0) * distRatio,
                    y: (node.y || 0) * distRatio,
                    z: (node.z || 0) * distRatio
                },
                node,
                1000
            );
        }
    }, []);

    // Loading state
    if (!characters || characters.length === 0) {
        return (
            <div className="empty-graph-state glass-card text-center p-5">
                <p>Establishing entity relationships... Please wait for analysis completion.</p>
            </div>
        );
    }

    return (
        <div ref={containerRef} className="graph-container-3d" style={{ position: 'relative', width: '100%', height: '480px', background: '#050505', padding: '0', overflow: 'hidden', borderRadius: '16px', border: '1px solid rgba(139, 92, 246, 0.2)' }}>

            <ForceGraph3D
                ref={fgRef}
                width={dimensions.width}
                height={dimensions.height}
                graphData={graphData}
                backgroundColor="#050505"
                showNavInfo={false}

                // Spacing and Layout
                d3Force="charge"
                d3AlphaDecay={0.02}
                d3VelocityDecay={0.3}
                numParticles={relationships?.length > 20 ? 20 : 8}

                // Link styling
                linkWidth={2}
                linkColor={(link) => getLinkColor(link)}
                linkCurvature={0.15}
                linkDirectionalParticles={2}
                linkDirectionalParticleWidth={2}
                linkDirectionalParticleSpeed={0.005}

                // Link labels
                linkThreeObjectExtend={true}
                linkThreeObject={linkThreeObject}
                linkPositionUpdate={linkPositionUpdate}

                // Node styling
                nodeThreeObject={nodeThreeObject}
                nodeThreeObjectExtend={false}

                // Interaction
                onNodeClick={handleNodeClick}
                onEngineStop={() => setIsLoaded(true)}
                controlType="orbit"
            />

            {/* Legend */}
            <div className="graph-legend" style={{ position: 'absolute', bottom: '20px', left: '20px', background: 'rgba(0, 0, 0, 0.7)', backdropFilter: 'blur(10px)', padding: '15px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', zIndex: 10 }}>
                <div style={{ fontSize: '10px', fontWeight: 'bold', color: '#8b5cf6', marginBottom: '10px', letterSpacing: '1px' }}>ENTITY TYPES</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#fff', fontSize: '12px' }}>
                        <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#8b5cf6' }}></div> Protagonist
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#fff', fontSize: '12px' }}>
                        <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#ef4444' }}></div> Antagonist
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#fff', fontSize: '12px' }}>
                        <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#10b981' }}></div> Supporting
                    </div>
                </div>
                <div style={{ fontSize: '10px', fontWeight: 'bold', color: '#10b981', marginTop: '15px', marginBottom: '10px', letterSpacing: '1px' }}>RELATIONSHIP TYPES</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#fff', fontSize: '12px' }}>
                        <div style={{ width: '10px', height: '3px', borderRadius: '2px', background: 'rgba(16, 185, 129, 0.6)' }}></div> Friend
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#fff', fontSize: '12px' }}>
                        <div style={{ width: '10px', height: '3px', borderRadius: '2px', background: 'rgba(239, 68, 68, 0.6)' }}></div> Enemy
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#fff', fontSize: '12px' }}>
                        <div style={{ width: '10px', height: '3px', borderRadius: '2px', background: 'rgba(251, 191, 36, 0.6)' }}></div> Family
                    </div>
                </div>
            </div>

            {/* Explicit Controls & Filters */}
            <div className="graph-controls" style={{ position: 'absolute', top: '20px', right: '20px', display: 'flex', flexDirection: 'column', gap: '10px', zIndex: 10 }}>
                {availableChapters.length > 1 && (
                    <select
                        value={selectedChapter}
                        onChange={(e) => setSelectedChapter(e.target.value)}
                        style={{
                            background: 'rgba(15, 23, 42, 0.8)',
                            color: '#fff',
                            border: '1px solid var(--primary-color)',
                            padding: '8px 12px',
                            borderRadius: '8px',
                            outline: 'none',
                            fontFamily: 'Poppins, sans-serif',
                            fontSize: '0.85rem',
                            cursor: 'pointer',
                            marginBottom: '10px'
                        }}
                    >
                        {availableChapters.map(ch => (
                            <option key={ch} value={ch}>{ch === 'All' ? 'All Timeline' : `Chapter ${ch}`}</option>
                        ))}
                    </select>
                )}
                <button onClick={zoomIn} title="Zoom In" style={{ width: '40px', height: '40px', borderRadius: '10px', border: '1px solid var(--primary-color)', background: 'rgba(139, 92, 246, 0.2)', color: '#fff', cursor: 'pointer', fontSize: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(5px)', transition: 'all 0.2s', alignSelf: 'flex-end' }}>
                    <ZoomIn size={20} />
                </button>
                <button onClick={zoomOut} title="Zoom Out" style={{ width: '40px', height: '40px', borderRadius: '10px', border: '1px solid var(--primary-color)', background: 'rgba(139, 92, 246, 0.2)', color: '#fff', cursor: 'pointer', fontSize: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(5px)', transition: 'all 0.2s', alignSelf: 'flex-end' }}>
                    <ZoomOut size={20} />
                </button>
                <button onClick={resetView} title="Reset View" style={{ width: '40px', height: '40px', borderRadius: '10px', border: '1px solid var(--primary-color)', background: 'rgba(139, 92, 246, 0.2)', color: '#fff', cursor: 'pointer', fontSize: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(5px)', transition: 'all 0.2s', alignSelf: 'flex-end' }}>
                    <RotateCcw size={18} />
                </button>
            </div>

            {/* Character Info Overlay (Appears when node is clicked) */}
            <AnimatePresence>
                {selectedNode && (
                    <motion.div
                        initial={{ opacity: 0, x: -50 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -50 }}
                        style={{
                            position: 'absolute',
                            top: '20px',
                            left: '20px',
                            width: '320px',
                            background: 'rgba(15, 23, 42, 0.85)',
                            backdropFilter: 'blur(16px)',
                            border: `1px solid ${getNodeColor(selectedNode)}`,
                            borderRadius: '16px',
                            padding: '20px',
                            zIndex: 20,
                            boxShadow: `0 10px 30px rgba(0,0,0,0.5), 0 0 20px ${getNodeColor(selectedNode)}33`
                        }}
                    >
                        <button
                            onClick={() => setSelectedNode(null)}
                            style={{ position: 'absolute', top: '15px', right: '15px', background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
                        >
                            <X size={18} />
                        </button>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '15px' }}>
                            <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: getNodeColor(selectedNode), display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
                                <User size={20} />
                            </div>
                            <div>
                                <h3 style={{ margin: 0, color: '#fff', fontSize: '1.2rem', fontFamily: 'Poppins, sans-serif' }}>{selectedNode.name}</h3>
                                <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '1px', color: getNodeColor(selectedNode), fontWeight: 'bold' }}>{selectedNode.role}</span>
                            </div>
                        </div>

                        <div style={{ maxHeight: '200px', overflowY: 'auto', paddingRight: '5px' }}>
                            <p style={{ color: '#cbd5e1', fontSize: '0.9rem', lineHeight: '1.6', margin: 0 }}>
                                {selectedNode.description || 'No description available for this entity in the text.'}
                            </p>
                        </div>

                        {selectedNode.keywords && selectedNode.keywords.length > 0 && (
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '15px', paddingTop: '15px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                                {selectedNode.keywords.map(kw => (
                                    <span key={kw} style={{ fontSize: '0.7rem', padding: '3px 8px', background: 'rgba(255,255,255,0.1)', borderRadius: '20px', color: '#e2e8f0' }}>{kw}</span>
                                ))}
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>

            <div style={{ position: 'absolute', top: '20px', left: '20px', color: 'rgba(255,255,255,0.4)', fontSize: '11px', letterSpacing: '0.5px', pointerEvents: 'none', userSelect: 'none' }}>
                CLICK TO FOCUS • DRAG TO ROTATE • SCROLL TO ZOOM
            </div>
        </div>
    );
};

export default CharacterGraph;
