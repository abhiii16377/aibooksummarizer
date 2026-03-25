import Collection from '../models/Collection.js';
import Book from '../models/Book.js';

/**
 * Collection Controller
 * Handles collection CRUD operations
 */

// Create a new collection
export const createCollection = async (req, res) => {
    try {
        const { name, description, coverColor } = req.body;

        const collection = await Collection.create({
            name,
            description: description || '',
            coverColor: coverColor || '#6366f1',
            createdBy: req.user._id
        });

        res.status(201).json({
            success: true,
            data: { collection }
        });
    } catch (error) {
        console.error('Create collection error:', error);
        res.status(500).json({ success: false, message: 'Error creating collection' });
    }
};

// Get all collections for user
export const getCollections = async (req, res) => {
    try {
        const collections = await Collection.find({ createdBy: req.user._id })
            .populate('books', 'title author type processingStatus')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: collections.length,
            data: { collections }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error fetching collections' });
    }
};

// Get single collection with books
export const getCollection = async (req, res) => {
    try {
        const collection = await Collection.findById(req.params.id)
            .populate({
                path: 'books',
                select: '-fullText' // Exclude full text for performance
            });

        if (!collection) {
            return res.status(404).json({ success: false, message: 'Collection not found' });
        }

        // Check ownership
        if (collection.createdBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'Access denied' });
        }

        res.status(200).json({
            success: true,
            data: { collection }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error fetching collection' });
    }
};

// Update collection
export const updateCollection = async (req, res) => {
    try {
        const { name, description, coverColor } = req.body;

        const collection = await Collection.findById(req.params.id);

        if (!collection) {
            return res.status(404).json({ success: false, message: 'Collection not found' });
        }

        if (collection.createdBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'Access denied' });
        }

        if (name) collection.name = name;
        if (description !== undefined) collection.description = description;
        if (coverColor) collection.coverColor = coverColor;

        await collection.save();

        res.status(200).json({
            success: true,
            data: { collection }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error updating collection' });
    }
};

// Delete collection
export const deleteCollection = async (req, res) => {
    try {
        const collection = await Collection.findById(req.params.id);

        if (!collection) {
            return res.status(404).json({ success: false, message: 'Collection not found' });
        }

        if (collection.createdBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'Access denied' });
        }

        if (collection.isDefault) {
            return res.status(400).json({ success: false, message: 'Cannot delete default collection' });
        }

        await Collection.findByIdAndDelete(req.params.id);

        res.status(200).json({ success: true, message: 'Collection deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error deleting collection' });
    }
};

// Add book to collection
export const addBookToCollection = async (req, res) => {
    try {
        const { bookId } = req.params;
        const { collectionId } = req.body;

        const collection = await Collection.findById(collectionId);
        if (!collection) {
            return res.status(404).json({ success: false, message: 'Collection not found' });
        }

        if (collection.createdBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'Access denied' });
        }

        const book = await Book.findById(bookId);
        if (!book) {
            return res.status(404).json({ success: false, message: 'Book not found' });
        }

        if (book.uploadedBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'Access denied' });
        }

        // Check if book is already in collection
        if (collection.books.includes(bookId)) {
            return res.status(400).json({ success: false, message: 'Book already in collection' });
        }

        collection.books.push(bookId);
        await collection.save();

        res.status(200).json({
            success: true,
            message: 'Book added to collection',
            data: { collection }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error adding book to collection' });
    }
};

// Remove book from collection
export const removeBookFromCollection = async (req, res) => {
    try {
        const { bookId, collectionId } = req.params;

        const collection = await Collection.findById(collectionId);
        if (!collection) {
            return res.status(404).json({ success: false, message: 'Collection not found' });
        }

        if (collection.createdBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'Access denied' });
        }

        collection.books = collection.books.filter(id => id.toString() !== bookId);
        await collection.save();

        res.status(200).json({
            success: true,
            message: 'Book removed from collection',
            data: { collection }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error removing book from collection' });
    }
};
