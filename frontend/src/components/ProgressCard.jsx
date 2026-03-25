import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cpu, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

const ProgressCard = ({ status, progress, text, language = 'English' }) => {
    const isTanglish = language === 'Tanglish';

    const getStatusIcon = () => {
        if (status === 'completed') return <CheckCircle2 className="text-green-400" />;
        if (status === 'failed') return <AlertCircle className="text-red-400" />;
        return <Loader2 className="animate-spin text-purple-400" />;
    };

    const getProcessingText = () => {
        if (isTanglish) {
            if (status === 'pending') return 'Wait pannunga, start aagudhu...';
            if (status === 'processing') return 'Processing nadandhu iruku...';
            if (status === 'completed') return 'Sema! Ready aayiduchu.';
            return 'Etho issue aayiduchu...';
        }
        return text || 'Neural process initialized...';
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="progress-card card"
        >
            <div className="progress-header">
                <div className="progress-title">
                    <Cpu size={18} />
                    <span>{isTanglish ? 'AI Analysis Status' : 'System Insight'}</span>
                </div>
                <div className="status-badge">
                    {getStatusIcon()}
                    <span>{status.toUpperCase()}</span>
                </div>
            </div>

            <div className="progress-body">
                <div className="progress-info">
                    <p className="status-message">{getProcessingText()}</p>
                    <span className="percent-text">{progress}%</span>
                </div>

                <div className="progress-bar-container">
                    <motion.div
                        className="progress-bar-fill"
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: 0.5, ease: "easeOut" }}
                    />
                </div>

                <div className="progress-meta">
                    <span>{isTanglish ? 'Time poikitu iruku...' : 'Neural compute active'}</span>
                    <span className="cosmic-sync">COSMIC SYNC</span>
                </div>
            </div>
        </motion.div>
    );
};

export default ProgressCard;
