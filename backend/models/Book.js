import mongoose from 'mongoose';

/**
 * Book Schema for storing uploaded books and their AI-generated content
 * Includes summaries, characters, and metadata
 */
const bookSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, 'Book title is required'],
            trim: true,
        },
        author: {
            type: String,
            trim: true,
            default: 'Unknown',
        },
        fileName: {
            type: String,
            required: true,
        },
        filePath: {
            type: String,
            required: true,
        },
        fileSize: {
            type: Number, // in bytes
        },
        mimeType: {
            type: String,
            required: true,
        },
        uploadedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        // Full text extracted from PDF
        fullText: {
            type: String,
        },
        // Overall book summary
        overallSummary: {
            type: String,
        },
        // Chapter-wise summaries
        chapters: [
            {
                chapterNumber: Number,
                chapterTitle: String,
                content: String,
                summary: String,
                wordCount: Number,
            },
        ],
        // Character mapping
        characters: [
            {
                name: {
                    type: String,
                    required: true,
                },
                description: {
                    type: String,
                },
                role: {
                    type: String, // protagonist, antagonist, supporting, etc.
                },
                appearances: [Number], // Chapter numbers or sections where character appears
                keywords: [String], // Specific keywords associated with this character
            },
        ],
        // Character Relationships
        relationships: [
            {
                source: String,
                target: String,
                relationship: String,
                description: String, // More detail on the relation
                type: { type: String, enum: ['positive', 'negative', 'neutral'], default: 'neutral' },
            }
        ],
        // Keywords for the entire book
        keywords: [String],
        // AI Generated Quiz
        quiz: [
            {
                question: String,
                options: [String],
                answer: String,
                explanation: String
            }
        ],
        // Content Type
        type: {
            type: String,
            enum: ['book', 'poem', 'article'],
            default: 'book'
        },
        // Multi-language summaries
        translations: {
            type: Map,
            of: {
                overallSummary: String,
                chapterSummaries: [String],
            },
            default: {},
        },
        // Audio summary metadata
        audioSummary: {
            hasAudio: {
                type: Boolean,
                default: false,
            },
            audioText: String, // Text used for TTS
            language: {
                type: String,
                default: 'en',
            },
        },
        // Processing status
        processingStatus: {
            type: String,
            enum: ['pending', 'processing', 'completed', 'failed'],
            default: 'pending',
        },
        // Metadata
        pageCount: Number,
        wordCount: Number,
        language: {
            type: String,
            default: 'en',
        },
        summarySize: {
            type: String,
            enum: ['small', 'medium', 'large'],
            default: 'medium',
        },
        progress: {
            type: Number,
            default: 0,
        },
        progressText: {
            type: String,
            default: 'Initializing...',
        },
        error: {
            type: String,
            default: null,
        },
        // Reading progress tracking
        readingProgress: {
            lastChapterRead: {
                type: Number,
                default: 0
            },
            lastPosition: {
                type: Number,
                default: 0
            },
            percentageComplete: {
                type: Number,
                default: 0
            },
            lastReadAt: {
                type: Date,
                default: null
            },
            totalReadingTime: {
                type: Number, // in minutes
                default: 0
            }
        },
        // Bookmarks and Notes
        bookmarks: [
            {
                chapterNumber: Number,
                position: Number,
                text: String,
                createdAt: {
                    type: Date,
                    default: Date.now
                }
            }
        ],
        notes: [
            {
                chapterNumber: Number,
                content: String,
                pageNumber: Number,
                createdAt: {
                    type: Date,
                    default: Date.now
                },
                updatedAt: {
                    type: Date,
                    default: Date.now
                }
            }
        ],
        // Book metadata
        genre: {
            type: String,
            default: ''
        },
        publishedYear: {
            type: Number
        },
        isbn: {
            type: String
        },
        // Rating and review
        rating: {
            type: Number,
            min: 1,
            max: 5,
            default: null
        },
        review: {
            type: String,
            default: ''
        },
        // Processing history for resume capability
        processingHistory: [
            {
                status: String,
                progress: Number,
                progressText: String,
                timestamp: {
                    type: Date,
                    default: Date.now
                }
            }
        ]
    },
    {
        timestamps: true,
    }
);

// Index for faster queries
bookSchema.index({ uploadedBy: 1, createdAt: -1 });
bookSchema.index({ title: 'text', author: 'text' }); // Text search index

const Book = mongoose.model('Book', bookSchema);

export default Book;
