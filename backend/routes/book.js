import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import {
    uploadBook,
    getBooks,
    getBook,
    deleteBook,
    translateBook,
    getAudioSummary,
    retryProcessing,
    searchBooks,
    updateReadingProgress,
    addBookmark,
    removeBookmark,
    addNote,
    updateNote,
    deleteNote,
    updateBookRating,
    getBookContent
} from '../controllers/bookController.js';
import { protect } from '../middleware/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

/**
 * Multer configuration for file uploads
 */
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, '..', 'uploads'));
    },
    filename: (req, file, cb) => {
        // Generate unique filename: timestamp-originalname
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, uniqueSuffix + '-' + file.originalname);
    },
});

// File filter - accept PDF, DOCX, EPUB, and Images
const fileFilter = (req, file, cb) => {
    const allowedMimeTypes = [
        'application/pdf',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
        'application/epub+zip', // EPUB
        'image/png',
        'image/jpeg',
        'image/jpg'
    ];

    // Also check file extension
    const allowedExtensions = ['.pdf', '.docx', '.epub', '.png', '.jpg', '.jpeg'];
    const ext = path.extname(file.originalname).toLowerCase();

    if (allowedMimeTypes.includes(file.mimetype) || allowedExtensions.includes(ext)) {
        cb(null, true);
    } else {
        cb(new Error('Invalid file type. Allowed: PDF, DOCX, EPUB, PNG, JPG'), false);
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 50 * 1024 * 1024, // 50MB limit
    },
});

/**
 * Book Routes
 * All routes are protected (require authentication)
 */

// Upload book
router.post('/upload', protect, upload.single('file'), uploadBook);

// Get all books for user
router.get('/', protect, getBooks);

// Search books
router.get('/search', protect, searchBooks);

// Get book content (full text for reading)
router.get('/:id/content', protect, getBookContent);

// Get single book
router.get('/:id', protect, getBook);

// Delete book
router.delete('/:id', protect, deleteBook);

// Translate book summary
router.post('/:id/translate', protect, translateBook);

// Get audio summary
router.get('/:id/audio', protect, getAudioSummary);

// Retry failed processing
router.post('/:id/retry', protect, retryProcessing);

// Reading progress
router.put('/:id/progress', protect, updateReadingProgress);

// Bookmarks
router.post('/:id/bookmarks', protect, addBookmark);
router.delete('/:id/bookmarks/:bookmarkId', protect, removeBookmark);

// Notes
router.post('/:id/notes', protect, addNote);
router.put('/:id/notes/:noteId', protect, updateNote);
router.delete('/:id/notes/:noteId', protect, deleteNote);

// Rating and review
router.put('/:id/rating', protect, updateBookRating);

export default router;
