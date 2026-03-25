import mongoose from 'mongoose';

/**
 * Collection Schema
 * For organizing books into custom folders/collections
 */
const collectionSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Collection name is required'],
        trim: true,
        maxlength: [50, 'Collection name cannot exceed 50 characters']
    },
    description: {
        type: String,
        trim: true,
        maxlength: [200, 'Description cannot exceed 200 characters'],
        default: ''
    },
    coverColor: {
        type: String,
        default: '#6366f1' // Default indigo color
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    books: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Book'
    }],
    isPublic: {
        type: Boolean,
        default: false
    },
    isDefault: {
        type: Boolean,
        default: false // "All Books" is a default collection
    }
}, {
    timestamps: true
});

// Index for faster queries
collectionSchema.index({ createdBy: 1, createdAt: -1 });

// Virtual for book count
collectionSchema.virtual('bookCount').get(function() {
    return this.books.length;
});

// Ensure virtuals are included in JSON
collectionSchema.set('toJSON', { virtuals: true });
collectionSchema.set('toObject', { virtuals: true });

const Collection = mongoose.model('Collection', collectionSchema);

export default Collection;
