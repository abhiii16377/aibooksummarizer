import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { booksAPI } from '../services/api';
import { UploadCloud, FileText, Image, BookOpen, Globe, Type, User, AlertCircle, CheckCircle, Loader2, Sparkles, Zap, FileCheck } from 'lucide-react';
import { motion } from 'framer-motion';
import './UploadBook.css';

/**
 * Upload Book/Poem Page
 * Form for uploading PDF books or poems with professional UI
 */
const UploadBook = () => {
    const [formData, setFormData] = useState({
        title: '',
        author: '',
        type: 'book',
        summarySize: 'medium',
    });
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];

        if (selectedFile) {
            const allowedTypes = [
                'application/pdf',
                'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                'image/png',
                'image/jpeg',
                'image/jpg'
            ];

            if (!allowedTypes.includes(selectedFile.type)) {
                setError('Please select a PDF, DOCX, PNG, or JPG file');
                setFile(null);
                e.target.value = '';
                return;
            }

            if (selectedFile.size > 50 * 1024 * 1024) {
                setError('File size must be less than 50MB');
                setFile(null);
                e.target.value = '';
                return;
            }

            setFile(selectedFile);
            setError('');

            if (!formData.title) {
                const fileNameWithoutExt = selectedFile.name.replace(/\.[^/.]+$/, '');
                const cleanedTitle = fileNameWithoutExt
                    .replace(/[_-]/g, ' ')
                    .replace(/\b\w/g, char => char.toUpperCase());

                setFormData(prev => ({
                    ...prev,
                    title: cleanedTitle
                }));
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!formData.title) {
            setError('Please enter a title');
            return;
        }

        if (!file) {
            setError('Please select a file');
            return;
        }

        setUploading(true);

        try {
            const uploadData = new FormData();
            uploadData.append('file', file);
            uploadData.append('title', formData.title);
            uploadData.append('author', formData.author || 'Unknown');
            uploadData.append('type', formData.type);
            uploadData.append('language', 'English');
            uploadData.append('summarySize', formData.summarySize || 'medium');

            await booksAPI.uploadBook(uploadData);

            setSuccess('Upload successful! Initializing processing sequence.');

            setFormData({ title: '', author: '', type: 'book' });
            setFile(null);

            setTimeout(() => {
                navigate('/dashboard');
            }, 2000);
        } catch (err) {
            console.error('Upload error:', err);
            setError(err.response?.data?.message || err.message || 'Failed to upload');
        } finally {
            setUploading(false);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="upload-page cosmic-theme"
        >
            <div className="container">
                <div className="upload-hero-section glass-panel">
                    <div className="upload-title-area">
                        <h1><span className="text-gradient">Neural Ingest</span></h1>
                        <p>Upload scholarly literature for multi-dimensional analysis and core extraction.</p>
                    </div>

                    <div className="upload-layout-grid">
                        <div className="upload-form-column">
                            {error && (
                                <div className="alert alert-error">
                                    <AlertCircle size={20} />
                                    <span>{error}</span>
                                </div>
                            )}
                            {success && (
                                <div className="alert alert-success">
                                    <CheckCircle size={20} />
                                    <span>{success}</span>
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="academic-form">
                                <div className="form-group">
                                    <label htmlFor="type" className="form-label">Classification</label>
                                    <div className="input-with-icon">
                                        <BookOpen size={18} className="input-icon" />
                                        <select
                                            id="type"
                                            name="type"
                                            value={formData.type}
                                            onChange={handleChange}
                                            className="form-select"
                                        >
                                            <option value="book">Literary Work (Book)</option>
                                            <option value="poem">Poetic Text (Poem)</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label htmlFor="title" className="form-label">Title</label>
                                    <div className="input-with-icon">
                                        <Type size={18} className="input-icon" />
                                        <input
                                            type="text"
                                            id="title"
                                            name="title"
                                            value={formData.title}
                                            onChange={handleChange}
                                            className="form-input"
                                            placeholder="Enter publication title"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label htmlFor="author" className="form-label">Principal Author</label>
                                    <div className="input-with-icon">
                                        <User size={18} className="input-icon" />
                                        <input
                                            type="text"
                                            id="author"
                                            name="author"
                                            value={formData.author}
                                            onChange={handleChange}
                                            className="form-input"
                                            placeholder="Author name"
                                        />
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label htmlFor="summarySize" className="form-label">Summary Depth</label>
                                    <div className="summary-size-selector">
                                        <label className={`size-option ${formData.summarySize === 'small' ? 'active' : ''}`}>
                                            <input
                                                type="radio"
                                                name="summarySize"
                                                value="small"
                                                checked={formData.summarySize === 'small'}
                                                onChange={handleChange}
                                            />
                                            <div className="size-icon small-icon">
                                                <Zap size={20} className="pulse-icon" />
                                            </div>
                                            <span className="size-label">Quick</span>
                                            <span className="size-desc">Brief overview</span>
                                        </label>
                                        <label className={`size-option ${formData.summarySize === 'medium' ? 'active' : ''}`}>
                                            <input
                                                type="radio"
                                                name="summarySize"
                                                value="medium"
                                                checked={formData.summarySize === 'medium'}
                                                onChange={handleChange}
                                            />
                                            <div className="size-icon medium-icon">
                                                <Sparkles size={20} className="float-icon" />
                                            </div>
                                            <span className="size-label">Standard</span>
                                            <span className="size-desc">Balanced detail</span>
                                        </label>
                                        <label className={`size-option ${formData.summarySize === 'large' ? 'active' : ''}`}>
                                            <input
                                                type="radio"
                                                name="summarySize"
                                                value="large"
                                                checked={formData.summarySize === 'large'}
                                                onChange={handleChange}
                                            />
                                            <div className="size-icon large-icon">
                                                <FileCheck size={20} className="spin-icon" />
                                            </div>
                                            <span className="size-label">Deep</span>
                                            <span className="size-desc">Comprehensive</span>
                                        </label>
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Source Document (PDF, DOCX, IMG)</label>
                                    <div className={`upload-dropzone ${file ? 'has-file' : ''}`}>
                                        <input
                                            type="file"
                                            id="file"
                                            accept=".pdf,.docx,.png,.jpg,.jpeg"
                                            onChange={handleFileChange}
                                            className="hidden-file-input"
                                            required
                                        />
                                        <label htmlFor="file" className="dropzone-label">
                                            <div className="dropzone-icon">
                                                {file ? <FileText size={32} /> : <UploadCloud size={32} />}
                                            </div>
                                            <div className="dropzone-text">
                                                {file ? file.name : 'Click to Upload Source File'}
                                            </div>
                                            {!file && <div className="dropzone-sub">Max Size: 50MB</div>}
                                        </label>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    className="btn btn-primary btn-block mt-4"
                                    disabled={uploading}
                                >
                                    {uploading ? (
                                        <>
                                            <Loader2 size={18} className="animate-spin" />
                                            <span>Synchronizing Data...</span>
                                        </>
                                    ) : (
                                        <>
                                            <UploadCloud size={18} />
                                            <span>Initialize System Ingest</span>
                                        </>
                                    )}
                                </button>
                            </form>
                        </div>

                        <div className="upload-guidance-column">
                            <div className="processing-steps glass-card">
                                <h3>Ingest Pipeline</h3>
                                <div className="step-item">
                                    <span className="step-num">01</span>
                                    <div>
                                        <h4>OCR & Extraction</h4>
                                        <p>Neural networks isolate textual data and structural anchors.</p>
                                    </div>
                                </div>
                                <div className="step-item">
                                    <span className="step-num">02</span>
                                    <div>
                                        <h4>Semantic Synthesis</h4>
                                        <p>AI generates multi-layered summaries and core thematic threads.</p>
                                    </div>
                                </div>
                                <div className="step-item">
                                    <span className="step-num">03</span>
                                    <div>
                                        <h4>Entity Mapping</h4>
                                        <p>Character interactions are projected into immersive 3D space.</p>
                                    </div>
                                </div>
                                <div className="step-item">
                                    <span className="step-num">04</span>
                                    <div>
                                        <h4>Audio Transcoding</h4>
                                        <p>Concise summaries are converted into high-fidelity neural voice.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div >
        </motion.div >
    );
};

export default UploadBook;
