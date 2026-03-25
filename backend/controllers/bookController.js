import Book from '../models/Book.js';
import User from '../models/User.js';
import {
    extractText,
    splitIntoChapters,
    countWords,
    cleanText,
} from '../services/extractionService.js';
import {
    generateChapterSummary,
    translateSummary,
    generateFullAnalysis,
} from '../services/geminiService.js';
import fs from 'fs';

/**
 * Book Controller
 * Handles book upload, processing, and retrieval
 */

/**
 * @route   POST /api/books/upload
 * @desc    Upload and process a PDF book or Poem
 * @access  Private
 */
export const uploadBook = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Please upload a file',
            });
        }

        const { title, author, type, language } = req.body;
        console.log("req.body", req.body);


        if (!title) {
            if (fs.existsSync(req.file.path)) {
                fs.unlinkSync(req.file.path);
            }
            return res.status(400).json({
                success: false,
                message: 'Please provide a title',
            });
        }

        const contentType = type || 'book';
        const selectedLanguage = language || 'English';
        const summarySize = req.body.summarySize || 'medium';

        const book = await Book.create({
            title,
            author: author || 'Unknown',
            type: contentType,
            language: selectedLanguage,
            summarySize,
            fileName: req.file.filename,
            filePath: req.file.path,
            fileSize: req.file.size,
            mimeType: req.file.mimetype,
            uploadedBy: req.user._id,
            processingStatus: 'pending',
        });

        await User.findByIdAndUpdate(req.user._id, {
            $push: { books: book._id },
        });

        processBook(book._id, selectedLanguage).catch((error) => {
            console.error('Background processing error:', error);
        });

        res.status(201).json({
            success: true,
            message: 'Upload successful. Neural processing initialized.',
            data: {
                book: {
                    id: book._id,
                    title: book.title,
                    author: book.author,
                    type: book.type,
                    language: selectedLanguage,
                    processingStatus: book.processingStatus,
                },
            },
        });
    } catch (error) {
        console.error('Upload book error:', error);
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }
        res.status(500).json({
            success: false,
            message: 'Server error uploading record',
            error: error.message,
        });
    }
};

/**
 * Robust Background processing function
 */
const processBook = async (bookId, language) => {
    try {
        const book = await Book.findById(bookId);
        if (!book) throw new Error('Book not found');

        book.processingStatus = 'processing';
        book.progress = 5;
        book.progressText = 'Establishing neural connection...';
        await book.save();

        console.log(`📖 System Ingest: Extracting text from ${book.title}...`);
        book.progress = 10;
        book.progressText = 'Extracting data packets...';
        await book.save();

        const extractionResult = await extractText(book.filePath, book.mimeType);
        const cleanedText = cleanText(extractionResult.text);

        book.fullText = cleanedText;
        book.pageCount = extractionResult.pages || 0;
        book.wordCount = countWords(cleanedText);
        book.progress = 20;
        book.progressText = 'Neural mapping initialized...';
        await book.save();

        // CRITICAL CHECK: Ensure text was actually extracted
        if (cleanedText.length < 50) {
            console.warn(`⚠️ Extraction yielded only ${cleanedText.length} characters. Analysis may be limited.`);
        }

        console.log(`⚡ Core Extraction: Performing AI Analysis in ${language}...`);
        book.progress = 25;
        book.progressText = 'Analyzing thematic vectors...';
        await book.save();

        const chapters = splitIntoChapters(cleanedText, book.type);
        const relevantChapters = chapters.slice(0, 100);

        // Start full analysis concurrently with language
        const fullAnalysisPromise = generateFullAnalysis(cleanedText, book.title, book.type, language, book.summarySize);

        const chaptersWithSummaries = [];
        const BATCH_SIZE = 3;

        if (relevantChapters.length > 0) {
            console.log(`📡 Processing ${relevantChapters.length} segments in ${language}...`);
            for (let i = 0; i < relevantChapters.length; i += BATCH_SIZE) {
                const batch = relevantChapters.slice(i, i + BATCH_SIZE);
                const batchResults = await Promise.all(
                    batch.map(async (chapter) => {
                        try {
                            const summary = await generateChapterSummary(chapter.content, chapter.chapterNumber, chapter.chapterTitle, language);
                            return { ...chapter, summary };
                        } catch (err) {
                            console.warn(`      ⚠️ Segment ${chapter.chapterNumber} failed:`, err.message);
                            return { ...chapter, summary: `Summary unavailable in ${language}` };
                        }
                    })
                );
                chaptersWithSummaries.push(...batchResults);

                // Update progress dynamically
                const percentComplete = Math.min(25 + Math.round((chaptersWithSummaries.length / relevantChapters.length) * 50), 75);
                book.progress = percentComplete;
                book.progressText = `Synthesizing neural nodes (${percentComplete}%)...`;
                await book.save();

                await new Promise(resolve => setTimeout(resolve, 100));
            }
        }

        console.log('🤖 Finalizing Neural Synthesis...');
        book.progressText = 'Finalizing event horizon analysis...';
        book.progress = 85;
        await book.save();

        const fullAnalysis = await fullAnalysisPromise;

        // SAFEGUARD: Check for Hallucination / Insufficient Content
        if (fullAnalysis.summary === 'ERROR: CONTENT_INSUFFICIENT') {
            console.warn('⚠️ AI detected insufficient content to summarize.');
            if (cleanedText.length > 500) {
                fullAnalysis.summary = `This document contains ${cleanedText.length} characters of text. A detailed summary could not be generated, but the content is available for reading.`;
                fullAnalysis.characters = [];
                fullAnalysis.relationships = [];
                fullAnalysis.keywords = [];
                fullAnalysis.quiz = [];
            } else {
                throw new Error('The AI could not read enough text to generate a valid summary. Please upload a clear, text-based PDF or DOCX file.');
            }
        }

        // Fallback for empty chapters
        if (chaptersWithSummaries.length === 0) {
            chaptersWithSummaries.push({
                chapterNumber: 1,
                chapterTitle: 'Full Text',
                content: cleanedText.substring(0, 1000),
                summary: fullAnalysis.summary || 'Summary unavailable',
                wordCount: countWords(cleanedText)
            });
        }

        book.overallSummary = fullAnalysis.summary;
        book.characters = fullAnalysis.characters || [];
        book.relationships = fullAnalysis.relationships || [];
        book.keywords = fullAnalysis.keywords || [];
        book.quiz = fullAnalysis.quiz || [];
        book.chapters = chaptersWithSummaries;

        if (fullAnalysis.audioSummary) {
            book.audioSummary = {
                hasAudio: true,
                audioText: fullAnalysis.audioSummary,
                language: language
            };
        }

        book.processingStatus = 'completed';
        book.progress = 100;
        book.progressText = 'Neural synthesis complete.';
        await book.save();
        console.log(`✅ System Analysis Completed: ${book.title} (${language})`);

    } catch (error) {
        console.error('❌ Neural Failure:', error);
        
        // Check if it's an API quota error
        const isQuotaError = error.message.includes('quota') || error.message.includes('429') || error.message.includes('rate limit');
        const errorMessage = isQuotaError 
            ? 'AI service quota exceeded. Please try again later or use a different API key.'
            : `Critical failure: ${error.message}`;
        
        await Book.findByIdAndUpdate(bookId, {
            processingStatus: 'failed',
            progressText: errorMessage,
            error: error.message
        });
    }
};

export const getBooks = async (req, res) => {
    try {
        const books = await Book.find({ uploadedBy: req.user._id })
            .sort({ createdAt: -1 })
            .select('-fullText');

        res.status(200).json({
            success: true,
            count: books.length,
            data: { books },
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error fetching books' });
    }
};

export const getBook = async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);
        if (!book || book.uploadedBy.toString() !== req.user._id.toString()) {
            return res.status(404).json({ success: false, message: 'Book not found' });
        }
        res.status(200).json({ success: true, data: { book } });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error fetching book' });
    }
};

export const deleteBook = async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);
        if (!book || book.uploadedBy.toString() !== req.user._id.toString()) {
            return res.status(404).json({ success: false, message: 'Book not found' });
        }

        if (fs.existsSync(book.filePath)) fs.unlinkSync(book.filePath);
        await User.findByIdAndUpdate(req.user._id, { $pull: { books: book._id } });
        await Book.findByIdAndDelete(req.params.id);

        res.status(200).json({ success: true, message: 'Book deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error deleting book' });
    }
};

export const translateBook = async (req, res) => {
    try {
        const { language } = req.body;
        const book = await Book.findById(req.params.id);
        if (!book || book.uploadedBy.toString() !== req.user._id.toString()) {
            return res.status(404).json({ success: false, message: 'Book not found' });
        }

        if (book.translations.has(language)) {
            return res.status(200).json({ success: true, data: { translation: book.translations.get(language) } });
        }

        const translatedSummary = await translateSummary(book.overallSummary, language);
        book.translations.set(language, { overallSummary: translatedSummary, chapterSummaries: [] });
        await book.save();

        res.status(200).json({ success: true, data: { translation: book.translations.get(language) } });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error translating' });
    }
};

export const getAudioSummary = async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);
        if (!book || !book.audioSummary.hasAudio) {
            return res.status(404).json({ success: false, message: 'Audio not found' });
        }
        res.status(200).json({ success: true, data: { audioText: book.audioSummary.audioText } });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error fetching audio' });
    }
};

/**
 * @route   POST /api/books/:id/retry
 * @desc    Retry processing a failed book
 * @access  Private
 */
export const retryProcessing = async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);
        if (!book || book.uploadedBy.toString() !== req.user._id.toString()) {
            return res.status(404).json({ success: false, message: 'Book not found' });
        }

        // Only allow retry if the book is in failed status
        if (book.processingStatus !== 'failed') {
            return res.status(400).json({ 
                success: false, 
                message: 'Can only retry failed processing. Current status: ' + book.processingStatus 
            });
        }

        // Reset the book status and trigger reprocessing
        book.processingStatus = 'pending';
        book.progress = 0;
        book.progressText = 'Queued for retry...';
        book.error = null;
        await book.save();

        // Start processing again
        const language = book.language || 'English';
        processBook(book._id, language).catch((error) => {
            console.error('Retry processing error:', error);
        });

        res.status(200).json({
            success: true,
            message: 'Processing retry initiated',
            data: {
                book: {
                    id: book._id,
                    title: book.title,
                    processingStatus: book.processingStatus,
                },
            },
        });
    } catch (error) {
        console.error('Retry processing error:', error);
        res.status(500).json({ success: false, message: 'Error retrying processing' });
    }
};

/**
 * @route   GET /api/books/search
 * @desc    Search books by title, author, or content
 * @access  Private
 */
export const searchBooks = async (req, res) => {
    try {
        const { q, type } = req.query;
        
        if (!q || q.length < 2) {
            return res.status(400).json({ 
                success: false, 
                message: 'Search query must be at least 2 characters' 
            });
        }

        const searchQuery = {
            uploadedBy: req.user._id
        };

        if (type === 'title') {
            searchQuery.title = { $regex: q, $options: 'i' };
        } else if (type === 'author') {
            searchQuery.author = { $regex: q, $options: 'i' };
        } else {
            // Search across title, author, and keywords
            searchQuery.$or = [
                { title: { $regex: q, $options: 'i' } },
                { author: { $regex: q, $options: 'i' } },
                { keywords: { $in: [new RegExp(q, 'i')] } }
            ];
        }

        const books = await Book.find(searchQuery)
            .select('title author type processingStatus pageCount wordCount createdAt')
            .limit(20)
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: books.length,
            data: { books }
        });
    } catch (error) {
        console.error('Search error:', error);
        res.status(500).json({ success: false, message: 'Error searching books' });
    }
};

/**
 * @route   GET /api/books/:id/content
 * @desc    Get full book content for reading
 * @access  Private
 */
export const getBookContent = async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);
        if (!book || book.uploadedBy.toString() !== req.user._id.toString()) {
            return res.status(404).json({ success: false, message: 'Book not found' });
        }

        if (!book.fullText) {
            return res.status(404).json({ success: false, message: 'No content available' });
        }

        res.status(200).json({
            success: true,
            data: {
                content: book.fullText,
                chapters: book.chapters
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error fetching content' });
    }
};

/**
 * @route   PUT /api/books/:id/progress
 * @desc    Update reading progress
 * @access  Private
 */
export const updateReadingProgress = async (req, res) => {
    try {
        const { lastChapterRead, lastPosition, percentageComplete, readingTime } = req.body;

        const book = await Book.findById(req.params.id);
        if (!book || book.uploadedBy.toString() !== req.user._id.toString()) {
            return res.status(404).json({ success: false, message: 'Book not found' });
        }

        if (lastChapterRead !== undefined) book.readingProgress.lastChapterRead = lastChapterRead;
        if (lastPosition !== undefined) book.readingProgress.lastPosition = lastPosition;
        if (percentageComplete !== undefined) book.readingProgress.percentageComplete = percentageComplete;
        if (readingTime !== undefined) book.readingProgress.totalReadingTime += readingTime;
        
        book.readingProgress.lastReadAt = new Date();
        await book.save();

        res.status(200).json({
            success: true,
            data: { readingProgress: book.readingProgress }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error updating progress' });
    }
};

/**
 * @route   POST /api/books/:id/bookmarks
 * @desc    Add bookmark to book
 * @access  Private
 */
export const addBookmark = async (req, res) => {
    try {
        const { chapterNumber, position, text } = req.body;

        const book = await Book.findById(req.params.id);
        if (!book || book.uploadedBy.toString() !== req.user._id.toString()) {
            return res.status(404).json({ success: false, message: 'Book not found' });
        }

        const bookmark = {
            chapterNumber,
            position,
            text,
            createdAt: new Date()
        };

        book.bookmarks.push(bookmark);
        await book.save();

        res.status(201).json({
            success: true,
            data: { bookmark: book.bookmarks[book.bookmarks.length - 1] }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error adding bookmark' });
    }
};

/**
 * @route   DELETE /api/books/:id/bookmarks/:bookmarkId
 * @desc    Remove bookmark
 * @access  Private
 */
export const removeBookmark = async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);
        if (!book || book.uploadedBy.toString() !== req.user._id.toString()) {
            return res.status(404).json({ success: false, message: 'Book not found' });
        }

        book.bookmarks = book.bookmarks.filter(
            b => b._id.toString() !== req.params.bookmarkId
        );
        await book.save();

        res.status(200).json({ success: true, message: 'Bookmark removed' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error removing bookmark' });
    }
};

/**
 * @route   POST /api/books/:id/notes
 * @desc    Add note to book
 * @access  Private
 */
export const addNote = async (req, res) => {
    try {
        const { chapterNumber, content, pageNumber } = req.body;

        const book = await Book.findById(req.params.id);
        if (!book || book.uploadedBy.toString() !== req.user._id.toString()) {
            return res.status(404).json({ success: false, message: 'Book not found' });
        }

        const note = {
            chapterNumber,
            content,
            pageNumber,
            createdAt: new Date(),
            updatedAt: new Date()
        };

        book.notes.push(note);
        await book.save();

        res.status(201).json({
            success: true,
            data: { note: book.notes[book.notes.length - 1] }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error adding note' });
    }
};

/**
 * @route   PUT /api/books/:id/notes/:noteId
 * @desc    Update note
 * @access  Private
 */
export const updateNote = async (req, res) => {
    try {
        const { content } = req.body;

        const book = await Book.findById(req.params.id);
        if (!book || book.uploadedBy.toString() !== req.user._id.toString()) {
            return res.status(404).json({ success: false, message: 'Book not found' });
        }

        const note = book.notes.id(req.params.noteId);
        if (!note) {
            return res.status(404).json({ success: false, message: 'Note not found' });
        }

        note.content = content;
        note.updatedAt = new Date();
        await book.save();

        res.status(200).json({
            success: true,
            data: { note }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error updating note' });
    }
};

/**
 * @route   DELETE /api/books/:id/notes/:noteId
 * @desc    Delete note
 * @access  Private
 */
export const deleteNote = async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);
        if (!book || book.uploadedBy.toString() !== req.user._id.toString()) {
            return res.status(404).json({ success: false, message: 'Book not found' });
        }

        book.notes = book.notes.filter(
            n => n._id.toString() !== req.params.noteId
        );
        await book.save();

        res.status(200).json({ success: true, message: 'Note deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error deleting note' });
    }
};

/**
 * @route   PUT /api/books/:id/rating
 * @desc    Update book rating and review
 * @access  Private
 */
export const updateBookRating = async (req, res) => {
    try {
        const { rating, review } = req.body;

        const book = await Book.findById(req.params.id);
        if (!book || book.uploadedBy.toString() !== req.user._id.toString()) {
            return res.status(404).json({ success: false, message: 'Book not found' });
        }

        if (rating !== undefined) {
            if (rating < 1 || rating > 5) {
                return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5' });
            }
            book.rating = rating;
        }
        
        if (review !== undefined) book.review = review;
        await book.save();

        res.status(200).json({
            success: true,
            data: { rating: book.rating, review: book.review }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error updating rating' });
    }
};
