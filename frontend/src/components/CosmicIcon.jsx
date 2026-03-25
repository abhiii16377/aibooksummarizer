import { memo } from 'react';
import './CosmicIcon.css';

/**
 * Epic 3D Animated AI Logo - Neon Cyberpunk Style
 * Features: floating neon core, orbiting rings, energy particles, lightning, tech grid
 */
const CosmicIcon = ({ size = 'md', className = '' }) => {
    const sizeClass = size === 'sm' ? 'cosmic-icon-sm' : size === 'lg' ? 'cosmic-icon-lg' : '';
    
    return (
        <div className={`cosmic-icon-container ${sizeClass} ${className}`}>
            {/* Neon glow aura */}
            <div className="neon-aura"></div>
            
            {/* Tech grid background */}
            <div className="tech-grid"></div>
            
            {/* Orbital rings */}
            <div className="orbit-ring orbit-1"></div>
            <div className="orbit-ring orbit-2"></div>
            
            {/* Main floating core */}
            <div className="cosmic-core">
                <div className="core-inner"></div>
            </div>
            
            {/* Energy particles */}
            <div className="energy-particles">
                <div className="particle"></div>
                <div className="particle"></div>
                <div className="particle"></div>
                <div className="particle"></div>
            </div>
            
            {/* Lightning effects */}
            <div className="lightning-container">
                <div className="lightning lightning-1"></div>
                <div className="lightning lightning-2"></div>
            </div>
        </div>
    );
};

export default memo(CosmicIcon);
